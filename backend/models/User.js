const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            match: [/^[a-zA-Z0-9._%+-]+@gmail\.com$/, "Only Gmail allowed"],
        },

        password: {
            type: String,
            required: true,
            minlength: 6,
        },

        hostelBlock: {
            type: String,
            required: true,
        },

        walletBalance: {
            type: Number,
            default: 5000,
        },

        wishlist: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Product",
            },
        ],

        isVerified: {
            type: Boolean,
            default: false,
        },

        otp: {
            type: String,
        },

        otpExpires: {
            type: Date,
        },
    },
    {
        timestamps: true,
    }
);

// 🔐 Compare Password
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// 🔐 Hash Password Before Saving
userSchema.pre("save", async function () {
    if (!this.isModified("password")) {
        return;
    }

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

const User = mongoose.model("User", userSchema);

module.exports = User;
