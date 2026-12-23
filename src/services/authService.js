
const User = require("../models/userModal")
const RefreshToken = require("../models/refreshToken")
const ServerError = require('../utils/serverError')
const { generateAccessToken, generateVerificationToken, generateRefreshToken, verifyEmailVerificationToken } = require("../utils/token")
const sendDynamicEmail = require('../helpers/mail/index')
const bcrypt = require('bcrypt');
const pug = require('pug');
const environments = require("../config/environment");
const { parseExpireDays } = require('../utils/dateParser')
const Otp = require("../models/otpModal")
const { generateOtp } = require('../utils/otp')

const OTP_EXPIRE_MINUTES = 10
const OTP_MAX_ATTEMPTS = 5


// verifyAccessToken


// const cookies = new Cookies()
class AuthService {
    register = async (payload) => {
        const data = payload

        const user = await User.find({
            email: payload.email
        })
        if (user.length > 0) {
            throw new ServerError("Email already exists", 409);
        }
        const hashPassword = bcrypt.hashSync(payload.password, 10)

        const newPayload = {
            ...payload, password: hashPassword
        }

        const newUser = await User.create(newPayload)

        // token
        const accessToken = generateAccessToken({
            id: newUser._id
        })
        const refreshToken = generateRefreshToken({
            id: newUser._id
        })

        const verificationToken = generateVerificationToken({
            id: newUser._id
        })



        // transport.sendMail({
        //     from: "info@khem.com",
        //     to: newUser.email,
        //     subject: "Hello from Mailtrap",
        //     text: "This is a test e-mail message."
        // }, (error, info) => {
        //     if (error) {
        //         return console.log(error);
        //     }
        //     console.log("Message sent: %s", info.messageId);
        // });
        const html = pug.renderFile('./src/helpers/template/verifyEmail.pug', {
            name: newUser.name,
            verificationUrl: `${environments.frontendVerifyUrl}?token=${verificationToken}`,
            expiryHours: 1
        });
        sendDynamicEmail("", newUser?.email, "this is test subject", html)



        return {
            data: {
                accessToken, refreshToken,
                user: {
                    name: newUser.name,
                    id: newUser?._id,
                    email: newUser?.email,
                    role: newUser?.role,
                    isVerified: newUser?.isVerified
                }
            },
            message: "user register successful"
        }

    }
    verifyEmail = async (token) => {
        try {
            // jwt verify 
            const decoded = verifyEmailVerificationToken(token)
            console.log("verify", decoded)
            if (decoded.id) {
                await User.updateOne({
                    _id: decoded.id
                }, {
                    isVerified: true
                },)
            }

        } catch (error) {
            throw error
        }
    }
    login = async (payload) => {
        // 1. check user
        const user = await User.findOne({
            email: payload.email
        })
        if (!user) {
            throw new ServerError("User does not exist", 401)
        }
        if (!user?.isVerified) {
            throw new ServerError("Please verify email", 401)
        }
        // 2. password verify
        const isVerifiedPassword = bcrypt.compareSync(payload.password, user.password)

        if (!isVerifiedPassword) {
            throw new ServerError("Password does not match", 401)
        }
        /// token generate
        const accessToken = generateAccessToken({
            id: user._id
        })
        const refreshToken = generateRefreshToken({
            id: user._id
        })


        const tokenExp = parseExpireDays(environments.refreshTokenExpireTime)
        console.log("tokenExpDate", tokenExp)
        // [0]
        const expiresAt = new Date()
        expiresAt.setDate(
            expiresAt.getDate() + tokenExp
        )
        // save refresh token to db
        await RefreshToken.create({
            userId: user.id,
            token: refreshToken,
            expiresAt
        })
        return {
            accessToken, refreshToken, user: {
                name: user.name,
                id: user?._id,
                email: user?.email,
                role: user?.role,
                isVerified: user?.isVerified
            }
        }
    }
    refresh = async (userId, token) => {
        const existingToken = await RefreshToken.findOne({
            token: token,
            userId,
            revokedAt: null
        })
        if (!existingToken) {
            throw new ServerError("Please provide a valid refresh token", 401)
        }
        const isExpired = existingToken.expiresAt < new Date()
        if (isExpired) {
            throw new ServerError("Refresh token is expired", 401)
        }
        const accessToken = generateAccessToken({
            id: userId
        })
        const refreshToken = generateRefreshToken({
            id: userId
        })
        if (existingToken) {
            await existingToken.updateOne({
                revokedAt: new Date(),
            });
        }
        const tokenExp = parseExpireDays(environments.refreshTokenExpireTime)
        const expiresAt = new Date()
        expiresAt.setDate(
            expiresAt.getDate() + tokenExp
        )
        await RefreshToken.create({
            userId,
            token: refreshToken,
            expiresAt
        })


        return {
            accessToken,
            refreshToken
        }
    }

    me = async (userId) => {
        const user = await User.findById(userId)
        return user
    }
    forgetPassword = async (email) => {
        const user = await User.findOne({
            email
        })
        if (!user) {
            throw new ServerError("User not found", 401)
        }
        // 1. generate a 6-digit OTP
        const otp = generateOtp()

        const expiresAt = new Date()
        expiresAt.setMinutes(expiresAt.getMinutes() + OTP_EXPIRE_MINUTES)

        // revoke any previous active OTPs so only the latest one works
        await Otp.updateMany(
            { userId: user._id, revokedAt: null },
            { revokedAt: new Date() }
        )

        // 2. store the  OTP
        await Otp.create({
            userId: user._id,
            otp,
            expiresAt
        })

        // 3. send the OTP by email
        const html = pug.renderFile('./src/helpers/template/forgetPasswordOtp.pug', {
            name: user.name,
            otp,
            expiryMinutes: OTP_EXPIRE_MINUTES
        });
        sendDynamicEmail("", user.email, "Your password reset code", html)

        return {
            message: "OTP sent to your email"
        }
    }

    resetPassword = async ({ email, otp, newPassword }) => {
        const user = await User.findOne({ email })
        if (!user) {
            throw new ServerError("Invalid or expired OTP", 400)
        }

        // latest active OTP for this user
        const otpRecord = await Otp.findOne({
            userId: user._id,
            revokedAt: null,
            expiresAt: { $gt: new Date() }
        }).sort({ createdAt: -1 })

        if (!otpRecord) {
            throw new ServerError("Invalid or expired OTP", 400)
        }

        if (otpRecord.otp !== otp) {
            otpRecord.attempts += 1
            // too many wrong guesses: kill this OTP, user must request a new one
            if (otpRecord.attempts >= OTP_MAX_ATTEMPTS) {
                otpRecord.revokedAt = new Date()
            }
            await otpRecord.save()
            throw new ServerError("Invalid or expired OTP", 400)
        }

        // update password
        user.password = bcrypt.hashSync(newPassword, 10)
        await user.save()

        // OTP is single-use
        otpRecord.revokedAt = new Date()
        await otpRecord.save()

        // log out all existing sessions
        await RefreshToken.updateMany(
            { userId: user._id, revokedAt: null },
            { revokedAt: new Date() }
        )

        return {
            message: "Password reset successful"
        }
    }
}



const authService = new AuthService()


module.exports = authService