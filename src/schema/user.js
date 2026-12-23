const z = require('zod')


const userSchema = z.object({
    name: z.string(),
    email: z.string(),
    password: z.string()
});


const loginSchema = z.object({
    email: z.string(),
    password: z.string()
});






const resetPasswordSchema = z.object({
    email: z.string(),
    otp: z.string().length(6),
    newPassword: z.string().min(6)
});


module.exports = { userSchema, loginSchema, resetPasswordSchema }