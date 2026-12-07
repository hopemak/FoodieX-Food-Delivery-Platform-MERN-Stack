import "dotenv/config";
import mongoose from "mongoose";
import Promo from "../models/promo.js";

await mongoose.connect(process.env.MONGODB_URI);

const promos = [
  { code: "LEWI10",    percent: 10, fixed: 0,  minOrder: 200, maxUses: 100, oncePerUser: true,  expires: "2027-12-31" },
  { code: "WELCOME50", percent: 0,  fixed: 50, minOrder: 300, maxUses: 50,  oncePerUser: true,  expires: "2027-12-31" },
];

for (const p of promos) {
  const exists = await Promo.findOne({ code: p.code });
  if (!exists) {
    await Promo.create({ ...p, active: true });
    console.log(`+ ${p.code}`);
  } else {
    console.log(`~ ${p.code} (skipped)`);
  }
}

await mongoose.disconnect();
console.log("Done.");
