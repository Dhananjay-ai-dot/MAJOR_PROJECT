
const Listing = require("../models/listing.js");
const axios = require("axios");
const mongoose = require("mongoose");

// INDEX ROUTE
module.exports.index = async (req, res) => {
    const { category, search } = req.query;

    let query = {};

    if (category) {
        query.category = {
            $regex: `^${category.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
            $options: "i"
        };
    }

    if (search && search.trim()) {
        query.title = {
            $regex: search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
            $options: "i"
        };
    }

    const allListings = await Listing.find(query);
    res.render("listings/index.ejs", { allListings, category, search });
};

// NEW LISTING FORM
module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};

// SHOW LISTING
module.exports.showListing = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        req.flash("error", "Invalid listing ID!");
        return res.redirect("/");
    }

    const listing = await Listing.findById(id)
        .populate("owner")
        .populate({
            path: "reviews",
            populate: {
                path: "author"
            }
        });

    if (!listing) {
        req.flash("error", "Listing not found!");
        return res.redirect("/");
    }

    res.render("listings/show.ejs", { listing });
};

// CREATE LISTING
module.exports.createListing = async (req, res) => {
    const newListing = new Listing(req.body.listing);

    newListing.owner = req.user._id;

    if (req.file) {
        newListing.image = {
            url: req.file.path,
            filename: req.file.filename
        };
    }

    try {
        const geoResponse = await axios.get(
            "https://nominatim.openstreetmap.org/search",
            {
                params: {
                    q: `${req.body.listing.location} ${req.body.listing.country}`,
                    format: "json",
                    limit: 1
                },
                headers: {
                    "User-Agent": "Tourify/1.0"
                },
                timeout: 10000
            }
        );

        const geoData = geoResponse.data[0];

        if (geoData) {
            newListing.geometry = {
                type: "Point",
                coordinates: [
                    parseFloat(geoData.lon),
                    parseFloat(geoData.lat)
                ]
            };
        }
    } catch (err) {
        console.log("Geocoding failed:", err.message);
    }

    await newListing.save();

    req.flash("success", "New listing created!");
    res.redirect("/");
};

// EDIT LISTING FORM
module.exports.renderEditListing = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        req.flash("error", "Invalid listing ID!");
        return res.redirect("/");
    }

    const listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing not found!");
        return res.redirect("/");
    }

    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250");

    res.render("listings/edit.ejs", {
        listing,
        originalImageUrl
    });
};

// UPDATE LISTING
module.exports.updateListing = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        req.flash("error", "Invalid listing ID!");
        return res.redirect("/");
    }

    const listing = await Listing.findByIdAndUpdate(
        id,
        { ...req.body.listing },
        { new: true, runValidators: true }
    );

    if (!listing) {
        req.flash("error", "Listing not found!");
        return res.redirect("/");
    }

    try {
        const geoResponse = await axios.get(
            "https://nominatim.openstreetmap.org/search",
            {
                params: {
                    q: `${req.body.listing.location} ${req.body.listing.country}`,
                    format: "json",
                    limit: 1
                },
                headers: {
                    "User-Agent": "Tourify/1.0"
                },
                timeout: 10000
            }
        );

        const geoData = geoResponse.data[0];

        if (geoData) {
            listing.geometry = {
                type: "Point",
                coordinates: [
                    parseFloat(geoData.lon),
                    parseFloat(geoData.lat)
                ]
            };
        }
    } catch (err) {
        console.log("Geocoding failed:", err.message);
    }

    if (req.file) {
        listing.image = {
            url: req.file.path,
            filename: req.file.filename
        };
    }

    await listing.save();

    req.flash("success", "Listing Updated!");
    res.redirect(`/${id}`);
};

// DELETE LISTING
module.exports.destroyListing = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        req.flash("error", "Invalid listing ID!");
        return res.redirect("/");
    }

    const deletedListing = await Listing.findByIdAndDelete(id);

    if (!deletedListing) {
        req.flash("error", "Listing not found!");
        return res.redirect("/");
    }

    req.flash("success", "Listing Deleted!");
    res.redirect("/");
};
