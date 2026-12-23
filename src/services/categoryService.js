
const Category = require("../models/categoryModal")
const ServerError = require("../utils/serverError")

class CategoryService {
    create = async (payload) => {
        const existing = await Category.findOne({ name: payload.name })
        if (existing) {
            throw new ServerError(`Category already exists`, 409)
        }
        const resp = await Category.create(payload)
        return resp
    }
    listAll = async () => {
        const allCategories = await Category.find()
        return allCategories
    }
    deleteById = async (id) => {
        const allCategories = await Category.findByIdAndDelete(id)
        return allCategories
    }
    updateById = async (id, payload) => {
        const updated = await Category.findByIdAndUpdate(id, payload, { new: true, runValidators: true })
        if (!updated) {
            throw new ServerError(`Category not found`, 404)
        }
        return updated
    }
}



const categoryService = new CategoryService()


module.exports = categoryService