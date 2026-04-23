const mongoose = require("mongoose");

const transactionSchema = mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "Product",
        },
        buyer: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "User",
        },
        seller: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "User",
        },
        amount: {
            type: Number,
            required: true,
        },
        status: {
            type: String,
            enum: ["escrow", "completed", "cancelled"],
            default: "escrow",
        },
        verificationToken: {
            type: String,
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Transaction", transactionSchema);
