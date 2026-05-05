const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log("Getting user info", email);
    console.log("Getting user password", password);

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = (password === user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // ✅ CREATE TOKEN
    const token = jwt.sign(
      { id: user._id, role: user.role },
      "secret123", // you can later move to .env
      { expiresIn: "1d" }
    );

    // ✅ SEND TOKEN + DATA
    res.json({
      token,
      role: user.role,
      _id: user._id,
      name: user.name
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // 1. Check if user already exists
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: "User already exists" });
    }

    // 2. Create new user (Saving password as PLAIN TEXT)
    user = new User({
      name,
      email,
      password, // No bcrypt here, as requested
      role: role || "user" // Default to 'user' if no role provided
    });

    await user.save();

    // 3. Create Token (so they are logged in immediately after registering)
    const token = jwt.sign(
      { id: user._id, role: user.role },
      "secret123",
      { expiresIn: "1d" }
    );

    res.status(201).json({
      token,
      role: user.role,
      _id: user._id,
      name: user.name
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;