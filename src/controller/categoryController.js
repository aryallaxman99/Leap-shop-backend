const { createCategorySchema } = require("../schema/category")
const categoryService = require("../services/categoryService")
const { uploadToCloudinary } = require("../config/cloudinary")


class CategoryController {
    createCategory = async (req, res, next) => {
        try {
            const payload = req.body
            const file = req.file
            createCategorySchema.parse(payload)

            let image_url = null
            if (file) {
                const result = await uploadToCloudinary(file.buffer)
                image_url = result.secure_url
            }
            
            const newPayload = {
                ...payload,
                image_url
            }

            const resp = await categoryService.create(newPayload)
            res.json({
                data: resp
            })
        } catch (error) {
            next(error)
        }

    }

    listCategory = async (req, res, next) => {
        try {
            const resp = await categoryService.listAll()
            res.json({
                data: resp
            })
        } catch (error) {
            next(error)
        }
    }

    deleteCategory = async (req, res, next) => {
        try {
            const { id } = req.params
            const resp = await categoryService.deleteById(id)
            res.json({
                data: resp,
            })
        } catch (error) {
            next(error)
        }
    }
    updateCategory = async (req, res, next) => {
        try {
            const { id } = req.params
            const payload = req.body
            const file = req.file

            let image_url = undefined
            if (file) {
                const result = await uploadToCloudinary(file.buffer)
                image_url = result.secure_url
            }

            const newPayload = {
                ...payload,
                ...(image_url !== undefined && { image_url })
            }

            const resp = await categoryService.updateById(id, newPayload)
            res.json({
                data: resp
            })
        } catch (error) {
            next(error)
        }
    }
}



const categoryController = new CategoryController()


module.exports = categoryController