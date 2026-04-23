const express = require("express");
const router = express.Router();
const {
    initiateTransaction,
    verifyTransaction,
    getMyPurchases,
    getMySales,
} = require("../controllers/transactionController");
const { protect } = require("../middleware/authMiddleware");

router.post("/initiate", protect, initiateTransaction);
router.post("/verify", protect, verifyTransaction);
router.get("/purchases", protect, getMyPurchases);
router.get("/sales", protect, getMySales);

module.exports = router;
