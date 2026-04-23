const express = require("express");
const router = express.Router();
const {
    getRequests,
    createRequest,
    getMyRequests,
    deleteRequest,
    markAsFulfilled,
} = require("../controllers/requestController");
const { protect } = require("../middleware/authMiddleware");

router.post("/", protect, createRequest);
router.get("/my-requests", protect, getMyRequests);
router.get("/", getRequests);
router.delete("/:id", protect, deleteRequest);
router.patch("/:id/fulfill", protect, markAsFulfilled);

module.exports = router;
