const express = require("express");
const router = express.Router();
const Payment = require("../models/Payment"); // Mongoose model
const { verifyToken, requireAdmin } = require("../middleware/auth"); // ✅ NEW

// 📥 Submit payment for manual PhonePe verification
router.post("/submit-payment", async (req, res) => {
  const { name, transactionId, bookTitle } = req.body;

  if (!name || !transactionId || !bookTitle) {
    return res.status(400).json({ error: "All fields are required" });
  }

  try {
    const newPayment = new Payment({
      name,
      transactionId,
      bookTitle,
      verified: false, // Admin will update this manually
    });

    await newPayment.save();
    res.status(200).json({ message: "Payment submitted successfully" });
  } catch (error) {
    console.error("❌ Payment submission failed:", error);
    res.status(500).json({ error: "Failed to submit payment" });
  }
});

// ✅ Check if payment is verified (used to unlock download) — public, any logged-in user can check their own
router.get("/verify-payment", async (req, res) => {
  const { transactionId, bookTitle } = req.query;

  if (!transactionId || !bookTitle) {
    return res.status(400).json({ error: "Missing transactionId or bookTitle" });
  }

  try {
    const payment = await Payment.findOne({ transactionId, bookTitle });
    res.json({ verified: payment?.verified || false });
  } catch (error) {
    console.error("❌ Verification check failed:", error);
    res.status(500).json({ error: "Verification failed" });
  }
});

// 🔒 GET all payments — ADMIN ONLY now
router.get("/all", verifyToken, requireAdmin, async (req, res) => {
  try {
    const payments = await Payment.find().sort({ _id: -1 });
    res.json(payments);
  } catch (error) {
    console.error("❌ Failed to fetch payments:", error);
    res.status(500).json({ error: "Failed to fetch payments" });
  }
});

// 🔒 PATCH — ADMIN ONLY now
router.patch("/verify/:id", verifyToken, requireAdmin, async (req, res) => {
  try {
    const payment = await Payment.findByIdAndUpdate(
      req.params.id,
      { verified: true },
      { new: true }
    );

    if (!payment) {
      return res.status(404).json({ error: "Payment not found" });
    }

    res.json({ message: "Payment marked as verified", payment });
  } catch (error) {
    console.error("❌ Failed to verify payment:", error);
    res.status(500).json({ error: "Failed to verify payment" });
  }
});

module.exports = router;