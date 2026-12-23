const mongoose = require("mongoose")


const otpSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    otp: {
        type: String,
        required: true
    },
    expiresAt: {
        type: Date,
        required: true
    },
    revokedAt: {
        type: Date
    },
    attempts: {
        type: Number,
        default: 0
    }

}, {
    timestamps: true
})



module.exports = mongoose.model("otp", otpSchema)