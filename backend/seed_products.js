const dns = require("dns");
try {
    dns.setServers(["8.8.8.8", "8.8.4.4"]); 
} catch (e) {}

require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/User");
const Product = require("./models/Product");

const sampleProducts = [
    { title: "Sony WH-1000XM4 Headphones", description: "Barely used, incredible ANC. Selling because I upgraded.", price: 12000, category: "Electronics", condition: "Like New", imageUrl: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=600" },
    { title: "React Native In Action (Book)", description: "Perfect book for learning React Native. No torn pages.", price: 400, category: "Books", condition: "Good", imageUrl: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600" },
    { title: "Graphic Tablet Wacom", description: "Great for digital art. Includes pen and spare nibs.", price: 3500, category: "Electronics", condition: "Used", imageUrl: "https://images.unsplash.com/photo-1588666309990-d68f08e3d4a6?w=600" },
    { title: "Mechanical Keyboard Red Switches", description: "RGB backlight, very clicky and tactile. Missing one switch puller.", price: 2000, category: "Gadgets", condition: "Good", imageUrl: "https://images.unsplash.com/photo-1595225476474-87563907a212?w=600" },
    { title: "Mini Fridge 50L", description: "Keeps drinks cold. Fits perfectly under a dorm desk.", price: 4500, category: "Room Essentials", condition: "Used", imageUrl: "https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=600" },
    { title: "Lab Coat Large", description: "Washed and clean. Used for exactly one semester.", price: 350, category: "Clothing", condition: "Good", imageUrl: "https://images.unsplash.com/photo-1618397746733-1eb9568d712e?w=600" },
    { title: "Iron Box Philips", description: "Works perfectly. Lightweight and easy to use.", price: 600, category: "Room Essentials", condition: "Like New", imageUrl: "https://images.unsplash.com/photo-1599839619722-39751411ea63?w=600" },
    { title: "Casio Scientific Calculator", description: "Allowed in most MUJ exams. Functions properly.", price: 800, category: "Books & Study", condition: "Good", imageUrl: "https://images.unsplash.com/photo-1611078712613-2d29e6141443?w=600" },
    { title: "Arduino Starter Kit", description: "Has uno board, jumper wires, sensors, and breadboard.", price: 1200, category: "Electronics", condition: "Used", imageUrl: "https://images.unsplash.com/photo-1555661530-68c8e92db614?w=600" },
    { title: "Electric Kettle 1.5L", description: "Boils water very fast. Perfect for late night maggi.", price: 750, category: "Room Essentials", condition: "Like New", imageUrl: "https://images.unsplash.com/photo-1594246961916-b82bea5671db?w=600" },
    { title: "Gaming Mouse Logitech G102", description: "Fast DPI settings. Cleaned before listing.", price: 1000, category: "Gadgets", condition: "Used", imageUrl: "https://images.unsplash.com/photo-1615663245857-ac931145a20e?w=600" },
    { title: "Drafter + Drawing Board", description: "Comes with pins and extra clips. Essential for civil/mech.", price: 500, category: "Books & Study", condition: "Good", imageUrl: "https://images.unsplash.com/photo-1522204523234-8729aa6e3d5f?w=600" },
    { title: "Acoustic Guitar Yamaha F280", description: "Sounds warm and rich. Includes soft bag.", price: 5500, category: "Other", condition: "Like New", imageUrl: "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=600" },
    { title: "Desk Lamp LED", description: "Has 3 color modes and brightness settings.", price: 450, category: "Room Essentials", condition: "Good", imageUrl: "https://images.unsplash.com/photo-1510427318536-22442475e7a9?w=600" },
    { title: "MUJ Hoodie Black L", description: "Barely worn. Really warm and comfortable.", price: 900, category: "Clothing", condition: "Like New", imageUrl: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600" }
];

const seedData = async () => {
    try {
        await connectDB();

        // 1. Get existing users
        const users = await User.find();
        
        if (users.length === 0) {
            console.log("No users found. Creating a dummy user first...");
            const defaultUser = await User.create({
                name: "Dummy Student",
                email: "dummy123@muj.manipal.edu",
                password: "password123",
                hostelBlock: "B3"
            });
            users.push(defaultUser);
        }

        console.log(`Found ${users.length} users. Distributing ${sampleProducts.length} new products among them...`);
        let addedCount = 0;

        for (let i = 0; i < sampleProducts.length; i++) {
            const productData = sampleProducts[i];
            
            // Assign product to a random user in DB
            const randomUser = users[Math.floor(Math.random() * users.length)];
            
            // Merge with standard MUJ defaults
            const newProduct = new Product({
                ...productData,
                seller: randomUser._id,
                hostelBlock: randomUser.hostelBlock || "B3",
                status: "available",
                meetupLocation: {
                    name: "Campus Food Court"
                }
            });

            await newProduct.save();
            addedCount++;
            console.log(`+ Inserted: ${productData.title} by ${randomUser.name}`);
        }

        console.log(`\n✅ Database seed successful: ${addedCount} products inserted!`);
        process.exit();
    } catch (error) {
        console.error("❌ Seed failed:", error);
        process.exit(1);
    }
}

seedData();
