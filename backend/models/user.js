import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    isAdmin:  { type: Boolean, default: false },
    isWaiter: { type: Boolean, default: false },
    resetToken: { type: String, default: null },
    resetTokenExpiry: { type: Date, default: null },
    referralCode: { type: String, unique: true, sparse: true },
    referredBy: { type: String, default: null },   // referral code of the user who referred them
    referralCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.pre("save", function (next) {
  if (!this.referralCode) {
    // Generate: LEWI- + 6 random uppercase alphanumerics
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "LEWI-";
    for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
    this.referralCode = code;
  }
  next();
});

const User = mongoose.model("User", userSchema);
export default User;