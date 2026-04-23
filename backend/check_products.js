const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

// Load env vars
dotenv.config({ path: path.join(__dirname, ".env") });

const Product = require("./models/Product");

const checkDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("✅ Connected to DB");

        const count = await Product.countDocuments();
        console.log(`📊 Total Products: ${count}`);

        const products = await Product.find({}, "title isDeleted status");
        console.log("📋 Products (Title | isDeleted | Status):");
        products.forEach(p => {
            console.log(`- ${p.title}: isDeleted=${p.isDeleted}, status=${p.status}`);
        });

        process.exit();
    } catch (error) {
        console.error("❌ Error:", error);
        process.exit(1);
    }
};

checkDB();
