const z = require('zod')



const createProductSchema = z.object({
    name: z.string().min(1, 'Name is required'),
    price: z.number().min(1, 'Price is required'),
    quantity: z.number().min(1, 'Quantity is required'),
    categoryId: z.string().min(1, 'Category id is required'),
});



module.exports = { createProductSchema }