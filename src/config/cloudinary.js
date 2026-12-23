const cloudinary = require('cloudinary').v2;
const { cloudinaryUrl } = require('./environment');

cloudinary.config({
    secure: true,
    ...(cloudinaryUrl && { cloudinary_url: cloudinaryUrl })
});

const uploadToCloudinary = (fileBuffer, folder = 'categories') => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder, resource_type: 'image' },
            (error, result) => {
                if (error) return reject(error);
                resolve(result);
            }
        );
        stream.end(fileBuffer);
    });
};

module.exports = { cloudinary, uploadToCloudinary };