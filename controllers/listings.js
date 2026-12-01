
const Listing = require("../models/listing.js");
const axios = require("axios");
const mongoose = require("mongoose");

// Escape special characters in search/category values
const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};


// INDEX ROUTE - SHOW ALL LISTINGS
module.exports.index = async (req, res) => {

    let { category, search } = req.query;

    let query = {};

    // CATEGORY FILTER (case-insensitive exact match)
    if (category) {
        query.category = {
            $regex: `^${escapeRegex(category)}$`,
            $options: "i"
        };
    }

    // SEARCH FILTER
    if (search && search.trim()) {
        query.title = {
            $regex: escapeRegex(search.trim()),
            $options: "i"
        };
    }

    // FETCH LISTINGS
    const allListings = await Listing.find(query);

    // DEBUG INFORMATION
    console.log("Selected category:", category || "All");
    console.log("Listings found:", allListings.length);

    res.render("listings/index.ejs", {
        allListings,
        category,
        search
    });
};


// RENDER NEW LISTING FORM
module.exports.renderNewForm = async (req, res) => {
    console.log(req.user);
    res.render("listings/new.ejs");
};


// SHOW LISTING
module.exports.showListing = async (req, res, next) => {

    let { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        req.flash("error", "Invalid listing ID!");
        return res.redirect("/");
    }

    const listing = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: {
                path: "author"
            }
        })
        .populate("owner");

    if (!listing) {
        req.flash("error", "Listing you requested does not exist!");
        return res.redirect("/");
    }

    res.render("listings/show.ejs", { listing });
};


// CREATE NEW LISTING
module.exports.createListing = async (req, res, next) => {

    let url = req.file.path;
    let filename = req.file.filename;

    const newListing = new Listing(req.body.listing);

    newListing.owner = req.user._id;
    newListing.image = { url, filename };

    // GEOCODING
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
                    "User-Agent": "WanderLust/1.0"
                }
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


// RENDER EDIT LISTING FORM
module.exports.renderEditListing = async (req, res, next) => {

    let { id } = req.params;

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

    originalImageUrl = originalImageUrl.replace(
        "/upload",
        "/upload/w_250"
    );

    res.render("listings/edit.ejs", {
        listing,
        originalImageUrl
    });
};


// UPDATE LISTING
module.exports.updateListing = async (req, res, next) => {

    let { id } = req.params;

    let listing = await Listing.findByIdAndUpdate(
        id,
        { ...req.body.listing },
        { new: true }
    );

    if (!listing) {
        req.flash("error", "Listing not found!");
        return res.redirect("/");
    }

    // UPDATE GEOCODING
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
                    "User-Agent": "WanderLust/1.0"
                }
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

    // UPDATE IMAGE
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
module.exports.destroyListing = async (req, res, next) => {

    let { id } = req.params;

    let deletedListing = await Listing.findByIdAndDelete(id);

    console.log(deletedListing);

    req.flash("success", "Listing Deleted!");

    res.redirect("/");
};
