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
            let img = "";
            let t = p.title.toLowerCase();
            
            if (t.includes("headphone") || t.includes("sony")) img = "/products/headphones.png";
            else if (t.includes("book") || t.includes("math") || t.includes("text")) img = "/products/book.png";
            else if (t.includes("wacom") || t.includes("tablet") || t.includes("ipad")) img = "/products/ipad.png";
            else if (t.includes("keyboard")) img = "/products/keyboard.png";
            else if (t.includes("fridge") || t.includes("kettle") || t.includes("iron")) img = "/products/minifridge.png";
            else if (t.includes("coat") || t.includes("lab coat")) img = "/products/labcoat.png";
            else if (t.includes("calculator")) img = "/products/calculator.png";
            else if (t.includes("arduino") || t.includes("mouse") || t.includes("drafter")) img = "/products/calculator.png";
            else if (t.includes("guitar")) img = "/products/guitar.png";
            else if (t.includes("lamp")) img = "/products/desklamp.png";
            else if (t.includes("hoodie")) img = "/products/hoodie.png";

            if (img && p.imageUrl !== img) {
                p.imageUrl = img;
                await p.save();
                count++;
            }
        }
        console.log(`✅ Assigned specific high-quality product images to ${count} database entries`);
        process.exit();
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
fixImages();
