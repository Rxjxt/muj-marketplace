const dns = require("dns");
try { dns.setServers(["8.8.8.8", "8.8.4.4"]); } catch (e) {}

require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Product = require("./models/Product");

const fixImages = async () => {
    try {
        await connectDB();
        const products = await Product.find();
        let count = 0;
        for (let p of products) {
            if (p.imageUrl && p.imageUrl.includes("images.unsplash.com")) {
                // generate a reliable picsum photo using its id as seed so it's consistent
                p.imageUrl = `https://picsum.photos/seed/${p._id}/600/400`;
                await p.save();
                count++;
            }
        }
        console.log(`✅ Fixed ${count} broken Unsplash image links in MongoDB`);
        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}
fixImages();
