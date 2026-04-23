const cloudinary = require("cloudinary").v2;
const dotenv = require("dotenv");

dotenv.config();

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME || "sample",
    api_key: process.env.CLOUDINARY_API_KEY || "sample",
    api_secret: process.env.CLOUDINARY_API_SECRET || "sample",
});

module.exports = cloudinary;
