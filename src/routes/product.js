const { Router } = require('express')
const authGuard = require('../middleware/authGuard')
const { isAdmin } = require('../middleware/rbac')
const upload = require('../middleware/uploader')
const productController = require('../controller/productController')

const productRoutes = Router()




productRoutes.post('/', authGuard, isAdmin, upload.array('images'), productController.createProduct)
productRoutes.get('/', productController.listProducts)
productRoutes.get('/:id', productController.listById)



module.exports = productRoutes