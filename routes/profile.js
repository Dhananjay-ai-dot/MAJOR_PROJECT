const express = require("express");
const router = express.Router();

// PROFILE
router.get("/profile", (req, res) => {
  res.render("users/profile", {
    currentUser: req.user,
    section: "profile"
  });
});

// LISTINGS
router.get("/profile/listings", async (req, res) => {
  const listings = await Listing.find({ owner: req.user._id });

  res.render("users/profile", {
    currentUser: req.user,
    section: "listings",
    listings
  });
});

// REVIEWS
router.get("/profile/bookings", async (req, res) => {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("listing");
  
    res.render("users/booking", { bookings });  
  });

// SETTINGS
router.get("/profile/settings", (req, res) => {
  res.render("users/profile", {
    currentUser: req.user,
    section: "settings"
  });
});

module.exports = router;