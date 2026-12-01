const express = require("express");
const router = express.Router();
const User = require("../models/user.js");

const Listing = require("../models/listing");
const Review = require("../models/review");

const wrapAsync = require("../utils/wrapAsync");
const passport =require("passport");
const { isLoggedIn } = require("../middleware.js");
const { saveRedirectUrl } = require("../middleware.js"); 

const userController = require("../controllers/users.js");

router.get("/profile", isLoggedIn, (req, res) => {
    res.render("users/profile", {
        currentUser: req.user,
        section: "profile"
    });
});

router.get("/profile/settings", isLoggedIn, (req, res) => {
    res.render("users/profile", {
        currentUser: req.user,
        section: "settings"
    });
});

router.get("/profile/listings", isLoggedIn, async (req, res) => {
    const listings = await Listing.find({ owner: req.user._id });

    res.render("users/profile", {
        currentUser: req.user,
        section: "listings",
        listings
    });
});

router.get("/profile/bookings", isLoggedIn, async (req, res) => {
    const bookings = []; // temporary fix (no model yet)

    res.render("users/profile", {
        currentUser: req.user,
        section: "bookings",
        bookings
    });
});

router.get("/profile/reviews", isLoggedIn, async (req, res) => {
    const reviews = await Review.find({ author: req.user._id });

    res.render("users/profile", {
        currentUser: req.user,
        section: "reviews",
        reviews
    });
});

router.route("/signup")
.get( userController.renderSignupForm)
.post(wrapAsync(userController.signup)
);

router.route("/login")
.get(userController.renderLoginForm)
.post(
    saveRedirectUrl,
    passport.authenticate("local",{
    // passport.authenticate =>MIDDLEWARE used to authenticate users requets
    failureRedirect :"/login",
    failureFlash:true,
 } ),
    userController.login
); 

router.get("/logout" , userController.logout);



//tickets program////tickets program////tickets program////tickets program////tickets program//
const Booking = require("../models/booking");
const PDFDocument = require("pdfkit");
const fs = require("fs");
const nodemailer = require("nodemailer");

router.post("/confirm-booking", isLoggedIn, async (req, res) => {
  const { checkIn, checkOut, totalPrice, listingId } = req.body;

  // 1. Save booking
  const booking = new Booking({
    user: req.user._id,
    listing: listingId,
    checkIn,
    checkOut,
    totalPrice
  });

  await booking.save();

  // 2. Generate PDF
  const filePath = `tickets/ticket-${booking._id}.pdf`;
  const doc = new PDFDocument();

  doc.pipe(fs.createWriteStream(filePath));

  doc.fontSize(20).text("WANDERLUST BOOKING TICKET", { align: "center" });
  doc.moveDown();

  doc.fontSize(14).text(`Name: ${req.user.username}`);
  doc.text(`Check-in: ${checkIn}`);
  doc.text(`Check-out: ${checkOut}`);
  doc.text(`Total: ₹${totalPrice}`);
  doc.text(`Booking ID: ${booking._id}`);

  doc.end();

  // 3. Send Email
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL,
      pass: process.env.EMAIL_PASS
    }
  });

  await transporter.sendMail({
    from: process.env.EMAIL,
    to: req.user.email,
    subject: "Booking Confirmed 🎉",
    text: "Your booking is confirmed. Ticket attached.",
    attachments: [
      {
        filename: "ticket.pdf",
        path: filePath
      }
    ]
  });

  res.json({ success: true });
});



module.exports = router ; 