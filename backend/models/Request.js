const mongoose = require("mongoose");

const requestSchema = mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "User",
        },
        title: {
            type: String,
            required: [true, "Please add a title for your request"],
            trim: true,
        },
        category: {
            type: String,
            required: [true, "Please select a category"],
        },
        description: {
            type: String,
            required: [true, "Please provide some details"],
        },
        status: {
            type: String,
            enum: ["open", "fulfilled"],
            default: "open",
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Request", requestSchema);
