require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const createManagement = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    const email = "management@srksolar.com";

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      console.log("Management account already exists.");
      return;
    }

    const hashedPassword = await bcrypt.hash(
      "ChangeThis@123",
      12
    );

    await User.create({
      name: "SRK Solar Management",
      email,
      password: hashedPassword,
      role: "management",
    });

    console.log("Management account created successfully.");
    console.log("Email:", email);
    console.log("Temporary password: ChangeThis@123");
  } catch (error) {
    console.error("Management account creation failed:", error);
  } finally {
    await mongoose.disconnect();
  }
};

createManagement();