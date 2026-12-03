import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";
import upload from "../middleware/upload.js";
import protect from "../middleware/authMiddleware.js";
import checkRole from "../middleware/checkRole.js";
import {
  uploadToCloudinary,
  deleteFromCloudinary,
} from "../utils/cloudinaryUpload.js";

const router = express.Router();

const getCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 24 * 60 * 60 * 1000, // 1 day
});

// REGISTER A NEW USER
router.post("/register", upload.single("image"), async (req, res) => {
  let uploadedPublicId;

  try {
    const { name, email, password, age, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email, and password are required",
      });
    }

    if (typeof password !== "string" || password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({
        message: "User already exists with this email",
      });
    }

    const allowedRoles = ["student", "admin"];
    const assignedRole = role || "student";
    if (!allowedRoles.includes(assignedRole)) {
      return res.status(400).json({
        message: "Invalid role. Allowed roles are student or admin",
      });
    }

    let imageUrl = "";
    let imagePublicId = "";

    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer);
      imageUrl = result.secure_url;
      imagePublicId = result.public_id;
      uploadedPublicId = result.public_id;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      age: age !== undefined && age !== "" ? Number(age) : undefined,
      role: assignedRole,
      imageUrl,
      imagePublicId,
    });

    res.status(201).json({
      message: "User registered successfully",
      user,
    });
  } catch (error) {
    await deleteFromCloudinary(uploadedPublicId);
    res.status(400).json({
      message: error.message,
    });
  }
});

// LOGIN USING EMAIL AND PASSWORD
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password || typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.cookie("token", token, getCookieOptions());

    res.status(200).json({
      message: "Login successful",
      user,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// LOGOUT BY CLEARING THE COOKIE
router.post("/logout", (_req, res) => {
  const { maxAge: _maxAge, ...clearOptions } = getCookieOptions();
  res.clearCookie("token", clearOptions);

  res.status(200).json({
    message: "Logged out successfully",
  });
});

// IDENTIFY THE LOGGED-IN USER (PROTECTED)
router.get("/me", protect, (req, res) => {
  res.status(200).json({
    user: req.user,
  });
});

// PROTECTED ROUTE FOR ANY AUTHENTICATED ROLE (STUDENT OR ADMIN)
router.get("/dashboard", protect, checkRole("student", "admin"), (req, res) => {
  res.status(200).json({
    message: `Welcome to your protected dashboard, ${req.user.name}!`,
    user: req.user,
    accessLevel: req.user.role,
  });
});

// ROLE-BASED PROTECTED ROUTE (ADMIN ONLY)
router.get("/admin", protect, checkRole("admin"), async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const adminCount = await User.countDocuments({ role: "admin" });
    const studentCount = await User.countDocuments({ role: "student" });

    res.status(200).json({
      message: `Admin access granted for ${req.user.name}`,
      user: req.user,
      stats: {
        totalUsers,
        adminCount,
        studentCount,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

export default router;
