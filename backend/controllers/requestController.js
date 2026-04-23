const asyncHandler = require("express-async-handler");
const Request = require("../models/Request");

// @desc    Get all open requests
// @route   GET /api/requests
// @access  Public
const getRequests = asyncHandler(async (req, res) => {
    const requests = await Request.find({ status: "open" })
        .populate("user", "name hostelBlock")
        .sort({ createdAt: -1 });

    res.json(requests);
});

// @desc    Create a request
// @route   POST /api/requests
// @access  Private
const createRequest = asyncHandler(async (req, res) => {
    const { title, category, description } = req.body;

    if (!title || !category || !description) {
        res.status(400);
        throw new Error("Please add all fields");
    }

    const request = await Request.create({
        user: req.user._id,
        title,
        category,
        description,
    });

    res.status(201).json(request);
});

// @desc    Get user requests
// @route   GET /api/requests/my-requests
// @access  Private
const getMyRequests = asyncHandler(async (req, res) => {
    const requests = await Request.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(requests);
});

// @desc    Delete a request
// @route   DELETE /api/requests/:id
// @access  Private
const deleteRequest = asyncHandler(async (req, res) => {
    const request = await Request.findById(req.params.id);

    if (!request) {
        res.status(404);
        throw new Error("Request not found");
    }

    // Check for user ownership
    if (request.user.toString() !== req.user._id.toString()) {
        res.status(401);
        throw new Error("User not authorized");
    }

    await Request.findByIdAndDelete(req.params.id);

    res.json({ message: "Request removed" });
});

// @desc    Mark as fulfilled
// @route   PATCH /api/requests/:id/fulfill
// @access  Private
const markAsFulfilled = asyncHandler(async (req, res) => {
    const request = await Request.findById(req.params.id);

    if (!request) {
        res.status(404);
        throw new Error("Request not found");
    }

    // Ensure authorized user
    if (request.user.toString() !== req.user._id.toString()) {
        res.status(401);
        throw new Error("User not authorized");
    }

    request.status = "fulfilled";
    const updatedRequest = await request.save();

    res.json(updatedRequest);
});

module.exports = {
    getRequests,
    createRequest,
    getMyRequests,
    deleteRequest,
    markAsFulfilled,
};
