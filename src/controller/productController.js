
const productService = require("../services/productService")
const { uploadToCloudinary } = require("../config/cloudinary")
const { createProductSchema } = require("../schema/product")


class ProductController {
    createProduct = async (req, res, next) => {
        try {
            const payload = req.body

            const payloadBeforeValidate = {
                ...payload,
                price: parseInt(payload.price),
                quantity: parseInt(payload.quantity)
            }

            const files = req.files


            console.log("files", files)

            createProductSchema.parse(payloadBeforeValidate)

            let image_urls = []
            if (files && files.length > 0) {
                const uploads = await Promise.all(
                    files.map((file) => uploadToCloudinary(file.buffer))
                )
                image_urls = uploads.map((result) => result.secure_url)
            }

            const newPayload = {
                ...payloadBeforeValidate,
                image_urls
            }

            console.log("newPayload", newPayload)

            const resp = await productService.create(newPayload)
            res.json({
                data: resp
            })
        } catch (error) {
            next(error)
        }

    }
    listProducts = async (req, res, next) => {
        try {
            const resp = await productService.listAll()
            res.json({
                data: resp
            })
        } catch (error) {
            next(error)
        }
    }

    listById = async (req, res, next) => {
        try {
            const { id } = req.params

            const resp = await productService.listById(id)
            res.json({
                data: resp
            })
        } catch (error) {
            next(error)
        }
    }

}



const productController = new ProductController()


module.exports = productController