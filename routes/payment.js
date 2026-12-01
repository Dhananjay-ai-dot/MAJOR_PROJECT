const express = require("express");
const router = express.Router();
const Booking = require("../models/booking");
const Razorpay = require("razorpay");

const { isLoggedIn } = require("../middleware");

let razorpay;

if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
  razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
} else {
  console.log("⚠️ Razorpay keys missing");
}

router.post("/create-order", async (req, res) => {
  const { amount } = req.body;

  const options = {
    amount: amount * 100,
    currency: "INR",
  };

  const order = await razorpay.orders.create(options);

  res.json(order);
});


router.post("/confirm-booking", isLoggedIn , async (req, res) => {
  try {
    console.log("🔥 HIT confirm-booking");
    console.log("USER:", req.user);

    const { checkIn, checkOut, totalPrice, listingId } = req.body;

    if (!req.user) {
      return res.status(401).json({ error: "User not logged in" });
    }

    const booking = new Booking({
      user: req.user._id,
      listing: listingId,
      checkIn,
      checkOut,
      totalPrice
    });

    await booking.save();

    console.log("✅ SAVED:", booking);
    
    console.log("🔥 SAVING BOOKING:", {
      user: req.user._id,
      listingId,
      totalPrice
    });

    res.json({ success: true });

  } catch (err) {
    console.log("❌ ERROR:", err);
    res.status(500).json({ error: "Booking failed" });
  }
});

module.exports = router;