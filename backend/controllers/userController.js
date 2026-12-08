import User from "../models/user.js";
import Promo from "../models/promo.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import validator from "validator";
import { sendPasswordResetEmail } from "../services/emailService.js";

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });
};

export const registerUser = async (req, res) => {
  try {
    const name     = String(req.body.name     || "").trim().slice(0, 80);
    const email    = String(req.body.email    || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!name || name.length < 2) {
      return res.status(400).json({ message: "Name must be at least 2 characters." });
    }
    if (!validator.isEmail(email)) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters." });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "User already exists" });
    }

    const user = await User.create({
      name,
      email,
      password,
    });

    if (user) {
      // Handle referral: if a valid referral code was provided, reward both sides
      let referrer = null;
      if (req.body.referralCode) {
        const code = String(req.body.referralCode).trim().toUpperCase();
        referrer = await User.findOne({ referralCode: code });
        if (referrer && String(referrer._id) !== String(user._id)) {
          user.referredBy = code;
          referrer.referralCount += 1;

          const mkPromo = (suffix) => `${code.slice(5)}-${suffix}`;
          const newCode = mkPromo("NEW");
          const refCode = mkPromo("REF");
          // Promo for the new user
          if (!(await Promo.findOne({ code: newCode }))) {
            await Promo.create({ code: newCode, fixed: 25, minOrder: 150, maxUses: 1, oncePerUser: true, active: true });
          }
          // Promo for the referrer
          if (!(await Promo.findOne({ code: refCode }))) {
            await Promo.create({ code: refCode, fixed: 25, minOrder: 150, maxUses: 1, oncePerUser: true, active: true });
          }
          await user.save();
          await referrer.save();
        }
      }

      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        referralCode: user.referralCode,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: "Invalid user data" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const loginUser = async (req, res) => {
  try {
    const email    = String(req.body.email    || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        referralCode: user.referralCode,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: "Invalid email or password" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: "User not found" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const { name, currentPassword, newPassword } = req.body;

    if (name) user.name = name.trim();

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ message: "Current password is required to set a new one." });
      }
      const match = await user.matchPassword(currentPassword);
      if (!match) return res.status(400).json({ message: "Current password is incorrect." });
      if (newPassword.length < 6) return res.status(400).json({ message: "New password must be at least 6 characters." });
      user.password = newPassword;
    }

    await user.save();
    res.json({ _id: user._id, name: user.name, email: user.email, isAdmin: user.isAdmin });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// Admin: list all users
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Admin: toggle isAdmin for a user
export const toggleAdmin = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    // prevent removing your own admin
    if (String(user._id) === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot change your own admin status.' });
    }
    user.isAdmin = !user.isAdmin;
    await user.save();
    res.json({ isAdmin: user.isAdmin });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: String(email || "").toLowerCase().trim() });

    // Always return success — never reveal whether email exists
    if (!user) {
      return res.json({ success: true, message: "If that email is registered, a reset link has been sent." });
    }

    // Generate a secure 32-byte token, valid for 1 hour
    const token = crypto.randomBytes(32).toString("hex");
    user.resetToken = token;
    user.resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    const resetUrl = `${process.env.FRONTEND_URL || "http://localhost:5173"}/reset-password?token=${token}`;
    await sendPasswordResetEmail({ to: email, name: user.name, resetUrl });

    res.json({ success: true, message: "If that email is registered, a reset link has been sent." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password || password.length < 6) {
      return res.status(400).json({ message: "Invalid request." });
    }

    const user = await User.findOne({
      resetToken: token,
      resetTokenExpiry: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({ message: "This reset link is invalid or has expired." });
    }

    user.password = password;
    user.resetToken = null;
    user.resetTokenExpiry = null;
    await user.save();

    res.json({ success: true, message: "Password updated successfully. You can now log in." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// Logged in: my referral code + how many people I referred
export const getMyReferral = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("referralCode referralCount referredBy");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({
      code: user.referralCode,
      count: user.referralCount || 0,
      referredBy: user.referredBy || null,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};
// Admin: toggle isWaiter for a user
export const toggleWaiter = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.isWaiter = !user.isWaiter;
    await user.save();
    res.json({ isWaiter: user.isWaiter });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};
