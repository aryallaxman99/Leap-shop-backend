const { Router } = require('express')
const categoryController = require('../controller/categoryController')
const authGuard = require('../middleware/authGuard')
const { isAdmin } = require('../middleware/rbac')
const upload = require('../middleware/uploader')

const categoryRoutes = Router()




categoryRoutes.post('/', authGuard, isAdmin, upload.single('image'), categoryController.createCategory)


categoryRoutes.get('/', categoryController.listCategory)
categoryRoutes.delete('/:id', authGuard, isAdmin, categoryController.deleteCategory)
categoryRoutes.put('/:id', authGuard, isAdmin, upload.single('image'), categoryController.updateCategory)


module.exports = categoryRoutes