require("dotenv").config();

const mongoose = require("mongoose");

const connectDB = require("../config/database");
const Customer = require("../models/Customer");
const WebsiteEnquiry = require("../models/WebsiteEnquiry");
const Lead = require("../models/Lead");

const BATCH_SIZE = 500;

const migrateRecords = async () => {
  try {
    await connectDB();

    const oldRecords = await Customer.find().lean();

    console.log(`Found ${oldRecords.length} original records.`);

    const websiteOperations = [];
    const leadOperations = [];

    for (const record of oldRecords) {
      const { source, __v, ...data } = record;

      const operation = {
        updateOne: {
          filter: { _id: record._id },
          update: { $setOnInsert: data },
          upsert: true,
        },
      };

      if (source === "excel") {
        leadOperations.push(operation);
      } else {
        websiteOperations.push(operation);
      }
    }

    for (let i = 0; i < websiteOperations.length; i += BATCH_SIZE) {
      await WebsiteEnquiry.collection.bulkWrite(
        websiteOperations.slice(i, i + BATCH_SIZE),
        { ordered: false }
      );

      console.log(
        `Website enquiries copied: ${Math.min(
          i + BATCH_SIZE,
          websiteOperations.length
        )}/${websiteOperations.length}`
      );
    }

    for (let i = 0; i < leadOperations.length; i += BATCH_SIZE) {
      await Lead.collection.bulkWrite(
        leadOperations.slice(i, i + BATCH_SIZE),
        { ordered: false }
      );

      console.log(
        `Excel leads copied: ${Math.min(
          i + BATCH_SIZE,
          leadOperations.length
        )}/${leadOperations.length}`
      );
    }

    console.log("\nMigration copy completed!");

    const websiteCount = await WebsiteEnquiry.countDocuments();
    const leadCount = await Lead.countDocuments();
    const originalCount = await Customer.countDocuments();

    console.log("\nFINAL VERIFICATION");
    console.log("------------------");
    console.log("Website enquiries:", websiteCount);
    console.log("Excel leads:", leadCount);
    console.log("Original records retained:", originalCount);
    console.log("Total copied:", websiteCount + leadCount);

    await mongoose.disconnect();

    console.log("\nMigration verification finished.");
    process.exit(0);
  } catch (error) {
    console.error("Migration failed:", error);
    await mongoose.disconnect();
    process.exit(1);
  }
};

migrateRecords();