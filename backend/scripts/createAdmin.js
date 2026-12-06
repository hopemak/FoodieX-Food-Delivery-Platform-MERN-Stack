import "dotenv/config";
import readline from "node:readline/promises";
import mongoose from "mongoose";
import User from "../models/user.js";

const email = (process.env.ADMIN_EMAIL || "cafelewi@gmail.com").toLowerCase();
const name = process.env.ADMIN_NAME || "Woliso Lewi Cafe Admin";

let password = process.env.ADMIN_PASSWORD;
if (!password) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  password = await rl.question(`Admin password for ${email}: `);
  rl.close();
}
if (!password || password.length < 8) {
  console.error("Password must be at least 8 characters.");
  process.exit(1);
}

await mongoose.connect(process.env.MONGODB_URI);
let user = await User.findOne({ email });
if (user) {
  user.password = password;
  user.isAdmin = true;
  await user.save();
  console.log(`Updated existing user and made admin: ${email}`);
} else {
  await User.create({ name, email, password, isAdmin: true });
  console.log(`Admin created: ${email}`);
}
await mongoose.disconnect();
