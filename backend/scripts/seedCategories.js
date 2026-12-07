import "dotenv/config";
import mongoose from "mongoose";
import Category from "../models/category.js";

await mongoose.connect(process.env.MONGODB_URI);

const cats = [
  { name: "Salad", order: 1 }, { name: "Rolls", order: 2 }, { name: "Deserts", order: 3 },
  { name: "Sandwich", order: 4 }, { name: "Cake", order: 5 }, { name: "Pure Veg", order: 6 },
  { name: "Pasta", order: 7 }, { name: "Noodles", order: 8 },
];

for (const c of cats) {
  const exists = await Category.findOne({ name: c.name });
  if (!exists) { await Category.create({ ...c, active: true }); console.log(`+ ${c.name}`); }
  else console.log(`~ ${c.name}`);
}
await mongoose.disconnect();
console.log("Done.");
