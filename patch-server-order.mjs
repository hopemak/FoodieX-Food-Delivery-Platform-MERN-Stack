import fs from "node:fs";
const file = "backend/controllers/orderController.js";
let t = fs.readFileSync(file, "utf8");
const crlf = t.includes("\r\n");
if (crlf) t = t.replace(/\r\n/g, "\n");
if (t.includes("DELIVERY_FEE")) { console.log("- already patched"); process.exit(0); }

const reps = [
  ['import Order from "../models/order.js";',
   `import mongoose from "mongoose";
import Order from "../models/order.js";
import Food from "../models/foodModel.js";

// Keep this the same as DELIVERY_FEE in frontend/src/config.js (or set DELIVERY_FEE in backend/.env)
const DELIVERY_FEE = Number(process.env.DELIVERY_FEE) || 50;`],

  ["const { items, totalAmount, paymentId, address } = req.body;",
   "const { items, address } = req.body;"],

  ["    const order = await Order.create({",
   `    // Prices and total are calculated here from the database, never trusted from the browser
    const ids = items.map((i) => String(i.foodId));
    if (!ids.every((id) => mongoose.isValidObjectId(id))) {
      return res.status(400).json({ message: "Some items are no longer on the menu. Please refresh and try again." });
    }
    const foods = await Food.find({ _id: { $in: ids } });
    const byId = new Map(foods.map((f) => [String(f._id), f]));

    const orderItems = [];
    let subtotal = 0;
    for (const i of items) {
      const food = byId.get(String(i.foodId));
      const qty = Math.floor(Number(i.quantity));
      if (!food || !(qty >= 1) || qty > 100) {
        return res.status(400).json({ message: "Invalid item or quantity in your order." });
      }
      orderItems.push({ foodId: String(food._id), name: food.name, quantity: qty, price: food.price });
      subtotal += food.price * qty;
    }
    const totalAmount = subtotal + DELIVERY_FEE;

    const order = await Order.create({`],

  ["      items,\n      totalAmount,\n      paymentId,\n",
   '      items: orderItems,\n      totalAmount,\n      paymentId: "cash-on-delivery",\n'],

  ['paymentStatus: "paid",', 'paymentStatus: "pending",'],
];
for (const [a, b] of reps) {
  if (!t.includes(a)) { console.log("x could not find: " + a.slice(0, 60)); process.exit(1); }
  t = t.replace(a, () => b);
}
if (crlf) t = t.replace(/\n/g, "\r\n");
fs.writeFileSync(file, t);
console.log("ok patched " + file);
