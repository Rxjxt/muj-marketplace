const dns = require("dns");
try {
    dns.setServers(["8.8.8.8", "8.8.4.4"]); // Force Google DNS
    console.log("Using Google DNS (8.8.8.8) for resolution");
} catch (e) {
    console.log("Could not set custom DNS servers");
}

const express = require("express");
const dotenv = require("dotenv");
dotenv.config(); // Load env vars first

const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");

connectDB();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("MUJ Marketplace API Running...");
});

app.use("/api/auth", authRoutes);

const { protect } = require("./middleware/authMiddleware");

app.get("/api/protected", protect, (req, res) => {
    res.json({
        message: "Access granted",
        user: req.user,
    });
});

app.use("/api/products", productRoutes);
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/chat", require("./routes/chatRoutes"));
app.use("/api/requests", require("./routes/requestRoutes"));
app.use("/api/transactions", require("./routes/transactionRoutes"));

const { notFound, errorHandler } = require("./middleware/errorMiddleware");

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
