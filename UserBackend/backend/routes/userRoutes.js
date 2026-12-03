import express from "express";
import bcrypt from "bcrypt";
import User from "../models/userModel.js";
import upload from "../middleware/upload.js";
import protect from "../middleware/authMiddleware.js";
import checkRole from "../middleware/checkRole.js";
import {
  uploadToCloudinary,
  deleteFromCloudinary,
} from "../utils/cloudinaryUpload.js";

const router = express.Router();

// CREATE USER (Admin only)
router.post("/", protect, checkRole("admin"), upload.single("image"), async (req, res) => {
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
      role: role || "student",
      imageUrl,
      imagePublicId,
    });

    res.status(201).json({
      message: "User created successfully",
      user,
    });
  } catch (error) {
    await deleteFromCloudinary(uploadedPublicId);
    res.status(400).json({
      message: error.message,
    });
  }
});

// GET ALL USERS (Protected - Admin only)
router.get("/", protect, checkRole("admin"), async (_req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// GET SINGLE USER (Protected - Self or Admin)
router.get("/:id", protect, async (req, res) => {
  try {
    const isSelf = req.user._id.toString() === req.params.id;
    if (!isSelf && req.user.role !== "admin") {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    const user = await User.findById(req.params.id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json(user);
  } catch (error) {
    res.status(400).json({
      message: "Invalid user ID",
    });
  }
});

// UPDATE USER (Protected - Self or Admin)
router.put("/:id", protect, upload.single("image"), async (req, res) => {
  let newPublicId;

  try {
    const isSelf = req.user._id.toString() === req.params.id;
    if (!isSelf && req.user.role !== "admin") {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    const { name, email, password, age, role } = req.body;

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (name !== undefined) user.name = name.trim();
    if (email !== undefined) user.email = email.toLowerCase().trim();
    if (age !== undefined && age !== "") user.age = Number(age);

    if (role !== undefined) {
      if (req.user.role !== "admin") {
        return res.status(403).json({
          message: "Only admin can change user roles",
        });
      }
      user.role = role;
    }

    if (password !== undefined && password !== "") {
      if (typeof password !== "string" || password.length < 6) {
        return res.status(400).json({
          message: "Password must be at least 6 characters long",
        });
      }
      user.password = await bcrypt.hash(password, 10);
    }

    const oldPublicId = user.imagePublicId;

    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer);
      newPublicId = result.public_id;
      user.imageUrl = result.secure_url;
      user.imagePublicId = result.public_id;
    }

    await user.save();

    if (req.file && oldPublicId) {
      await deleteFromCloudinary(oldPublicId);
    }

    res.status(200).json({
      message: "User updated successfully",
      user,
    });
  } catch (error) {
    await deleteFromCloudinary(newPublicId);
    res.status(400).json({
      message: error.message,
    });
  }
});

// DELETE USER (Protected - Admin only)
router.delete("/:id", protect, checkRole("admin"), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    await deleteFromCloudinary(user.imagePublicId);
    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "User deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

export default router;
