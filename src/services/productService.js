
const Product = require("../models/productModal")
const ServerError = require("../utils/serverError")

class ProductService {
    create = async (payload) => {
        const existing = await Product.findOne({ name: payload.name })
        if (existing) {
            throw new ServerError(`Product already exists`, 409)
        }
        const resp = await Product.create(payload)
        return resp
    }
    listAll = async () => {
        const allProducts = await Product.find().populate('categoryId').lean().exec();
        const finalProducts = allProducts.map(({ categoryId, ...item }) => ({
            ...item,
            category: categoryId
        }))
        return finalProducts
    }
    listById = async (id) => {
        const product = await Product.findById(id).populate('categoryId').lean().exec();
        const finalProducts = {
            ...product,
            category: product.categoryId,
            categoryId: product.categoryId._id
        }
        return finalProducts
    }
}



const productService = new ProductService()


module.exports = productService