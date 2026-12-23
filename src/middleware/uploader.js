const multer = require('multer')

const fileFilter = (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/jpg']
    if (allowed.includes(file.mimetype)) {
        cb(null, true)
    } else {
        cb(new Error('Only JPG and PNG files are allowed'), false)
    }
}

const upload = multer({ storage: multer.memoryStorage(), fileFilter, limits: { fileSize: 4 * 1024 * 1024 * 1024 } })

module.exports = upload

