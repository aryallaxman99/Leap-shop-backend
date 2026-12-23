const { Router } = require('express')
const authRoutes = require('./auth')
const userRoutes = require('./user')
const categoryRoutes = require('./category')
const productRoutes = require('./product')
const paymentRoutes = require('./payment')

const router = Router()



// all routes
router.use("/auth", authRoutes)
router.use("/user", userRoutes)
router.use("/category", categoryRoutes)
router.use("/product", productRoutes)
router.use("/payment", paymentRoutes)






module.exports = router