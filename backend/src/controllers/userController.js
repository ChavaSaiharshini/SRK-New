const User = require("../models/User");
const bcrypt = require("bcryptjs");

const createStaffAccount = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const allowedStaffRoles = ["call_center", "field_staff"];

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    if (!allowedStaffRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff role.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
    });

    return res.status(201).json({
      success: true,
      message: "Staff account created successfully.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Staff account creation error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create staff account.",
    });
  }
};

module.exports = {
  createStaffAccount,
};