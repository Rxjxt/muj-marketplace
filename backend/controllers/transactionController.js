const asyncHandler = require("express-async-handler");
const Transaction = require("../models/Transaction");
const User = require("../models/User");
const Product = require("../models/Product");

// Generate 6-digit verification token
const generateToken = () => Math.floor(100000 + Math.random() * 900000).toString();

// @desc    Initiate escrow transaction
// @route   POST /api/transactions/initiate
// @access  Private
const initiateTransaction = asyncHandler(async (req, res) => {
    const { productId } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
        res.status(404);
        throw new Error("Product not found");
    }

    if (product.seller.toString() === req.user._id.toString()) {
        res.status(400);
        throw new Error("You cannot buy your own product");
    }

    if (product.status === "sold") {
        res.status(400);
        throw new Error("Product is already sold or currently in escrow");
    }

    // Mark product as sold/reserved to prevent others from buying
    product.status = "sold";
    await product.save();

    const verificationToken = generateToken();

    const transaction = await Transaction.create({
        product: product._id,
        buyer: req.user._id,
        seller: product.seller,
        amount: product.price,
        status: "escrow",
        verificationToken,
    });

    res.status(201).json(transaction);
});

// @desc    Verify and complete transaction (Seller scans QR)
// @route   POST /api/transactions/verify
// @access  Private
const verifyTransaction = asyncHandler(async (req, res) => {
    const { transactionId, token } = req.body;

    const transaction = await Transaction.findById(transactionId).populate("seller");

    if (!transaction) {
        res.status(404);
        throw new Error("Transaction not found");
    }

    if (transaction.status === "completed") {
        res.status(400);
        throw new Error("Transaction is already completed");
    }

    if (transaction.seller._id.toString() !== req.user._id.toString()) {
        res.status(401);
        throw new Error("Only the seller can verify and claim these funds");
    }

    if (transaction.verificationToken !== token) {
        res.status(400);
        throw new Error("Invalid verification code");
    }

    // Complete transaction
    transaction.status = "completed";
    await transaction.save();

    res.json({ message: "Transaction completed successfully. Physical delivery verified.", transaction });
});

// @desc    Get user's transactions (buying)
// @route   GET /api/transactions/purchases
// @access  Private
const getMyPurchases = asyncHandler(async (req, res) => {
    const transactions = await Transaction.find({ buyer: req.user._id })
        .populate("product")
        .populate("seller", "name email")
        .sort({ createdAt: -1 });
    res.json(transactions);
});

// @desc    Get user's transactions (selling)
// @route   GET /api/transactions/sales
// @access  Private
const getMySales = asyncHandler(async (req, res) => {
    const transactions = await Transaction.find({ seller: req.user._id })
        .populate("product")
        .populate("buyer", "name email")
        .sort({ createdAt: -1 });
    res.json(transactions);
});

module.exports = {
    initiateTransaction,
    verifyTransaction,
    getMyPurchases,
    getMySales,
};
