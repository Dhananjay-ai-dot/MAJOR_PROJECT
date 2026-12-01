
const mongoose = require("mongoose");
require("dotenv").config();

const Listing = require("../models/listing.js");
const initData = require("./data.js");

const DB_URL =
    process.env.ATLASDB_URL ||
    process.env.MONGO_URL ||
    process.env.DB_URL;

async function main() {
    if (!DB_URL) {
        throw new Error("Database URL not found in .env file");
    }

    await mongoose.connect(DB_URL);
    console.log("Connected to database");

    // Remove old sample listings
    await Listing.deleteMany({});
    console.log("Old listings deleted");

    // Insert all 15 new listings
    const insertedListings = await Listing.insertMany(initData.data);

    console.log(`${insertedListings.length} listings inserted successfully`);

    await mongoose.connection.close();
}

main().catch(async (err) => {
    console.error(err);
    await mongoose.connection.close();
    process.exit(1);
});
