const { Router } = require('express')
const authGuard = require('../middleware/authGuard')
const { createIntent } = require('../controller/paymentController')

const router = Router()

router.post('/create-intent', authGuard, createIntent)

module.exports = router
