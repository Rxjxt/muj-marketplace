const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const generateToken = require("../utils/generateToken");
const transporter = require("../config/emailConfig");

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
    const { name, email, password, hostelBlock } = req.body;

    // Check if email ends with @gmail.com
    if (!email.endsWith("@gmail.com")) {
        res.status(400);
        throw new Error("Only @gmail.com addresses are allowed");
    }

    // Check if user exists
    let user = await User.findOne({ email });

    // Generate a 6 digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    if (user) {
        if (user.isVerified) {
            res.status(400);
            throw new Error("User already exists and is verified");
        } else {
            // Unverified user trying to register again, update OTP and password
            user.password = password;
            user.name = name;
            user.hostelBlock = hostelBlock;
            user.otp = otp;
            user.otpExpires = otpExpires;
            await user.save();
        }
    } else {
        // Create new unverified user
        user = await User.create({
            name,
            email,
            password,
            hostelBlock,
            isVerified: false,
            otp,
            otpExpires
        });
    }

    // Send email
    if (user) {
        try {
            await transporter.sendMail({
                from: `"Marketplace" <${process.env.EMAIL_USER}>`,
                to: email,
                subject: "Verify Your Campus Marketplace Account",
                html: `
                    <h2>Welcome to Campus Marketplace!</h2>
                    <p>Your verification code is: <strong>${otp}</strong></p>
                    <p>This code will expire in 10 minutes.</p>
                `,
            });
            res.status(201).json({ message: "Verification OTP sent to email." });
        } catch (error) {
            console.error("Email send error:", error);
            res.status(500);
            throw new Error("Error sending verification email");
        }
    } else {
        res.status(400);
        throw new Error("Invalid user data");
    }
});

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
        if (!user.isVerified) {
            res.status(401);
            throw new Error("Please verify your email address first");
        }
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            hostelBlock: user.hostelBlock,
            wishlist: user.wishlist,
            token: generateToken(user._id),
        });
    } else {
        res.status(401);
        throw new Error("Invalid email or password");
    }
});

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateUserProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);

    if (user) {
        user.name = req.body.name || user.name;
        user.email = req.body.email || user.email;
        user.hostelBlock = req.body.hostelBlock || user.hostelBlock;

        if (req.body.password) {
            user.password = req.body.password;
        }

        const updatedUser = await user.save();

        res.json({
            _id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            hostelBlock: updatedUser.hostelBlock,
            wishlist: updatedUser.wishlist,
            token: generateToken(updatedUser._id),
        });
    } else {
        res.status(404);
        throw new Error("User not found");
    }
});

// @desc    Verify OTP for Registration
// @route   POST /api/auth/verify-otp
// @access  Public
const verifyOTP = asyncHandler(async (req, res) => {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
        res.status(404);
        throw new Error("User not found");
    }

    if (user.isVerified) {
        res.status(400);
        throw new Error("User is already verified");
    }

    if (user.otp !== otp || user.otpExpires < Date.now()) {
        res.status(400);
        throw new Error("Invalid or expired OTP");
    }

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    res.status(200).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        hostelBlock: user.hostelBlock,
        wishlist: user.wishlist,
        token: generateToken(user._id),
    });
});

// @desc    Send password reset OTP to email
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = asyncHandler(async (req, res) => {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
        res.status(404);
        throw new Error("No account found with that email address");
    }

    if (!user.isVerified) {
        res.status(401);
        throw new Error("Account is not verified yet");
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    user.otp = otp;
    user.otpExpires = otpExpires;
    await user.save();

    try {
        await transporter.sendMail({
            from: `"Marketplace" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: "Password Reset Code - Campus Marketplace",
            html: `
                <h2>Password Reset Request</h2>
                <p>Your password reset code is: <strong>${otp}</strong></p>
                <p>This code will expire in 10 minutes.</p>
                <p>If you did not request this, please ignore this email.</p>
            `,
        });
        res.status(200).json({ message: "Password reset OTP sent to email." });
    } catch (error) {
        console.error("Email send error:", error);
        res.status(500);
        throw new Error("Error sending password reset email");
    }
});

// @desc    Reset password using OTP
// @route   POST /api/auth/reset-password
// @access  Public
const resetPasswordWithOTP = asyncHandler(async (req, res) => {
    const { email, otp, newPassword } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
        res.status(404);
        throw new Error("User not found");
    }

    if (user.otp !== otp || user.otpExpires < Date.now()) {
        res.status(400);
        throw new Error("Invalid or expired OTP");
    }

    if (!newPassword || newPassword.length < 6) {
        res.status(400);
        throw new Error("Password must be at least 6 characters");
    }

    user.password = newPassword;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    res.status(200).json({ message: "Password reset successfully. Please log in." });
});

module.exports = { registerUser, loginUser, updateUserProfile, verifyOTP, forgotPassword, resetPasswordWithOTP };
