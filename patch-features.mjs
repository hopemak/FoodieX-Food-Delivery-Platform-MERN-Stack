import fs from "node:fs";
let failed = false;
const c = (n) => fs.readFileSync(".chunks/" + n + ".txt", "utf8").replace(/\r\n/g, "\n").replace(/\n$/, "");
function patch(file, marker, steps) {
  if (!fs.existsSync(file)) { console.log("x " + file + " not found"); failed = true; return; }
  let t = fs.readFileSync(file, "utf8");
  const crlf = t.includes("\r\n");
  if (crlf) t = t.replace(/\r\n/g, "\n");
  if (t.includes(marker)) { console.log("- already patched " + file); return; }
  for (const [a, b] of steps) {
    const n = t.split(a).length - 1;
    if (n !== 1) { console.log("x " + file + ": expected 1 match, found " + n + " for: " + a.slice(0, 70)); failed = true; return; }
    t = t.replace(a, () => b);
  }
  if (crlf) t = t.replace(/\n/g, "\r\n");
  fs.writeFileSync(file, t);
  console.log("ok patched " + file);
}

patch("backend/models/order.js", "pointsUsed", [
  ["    deliveryFee: Number,\n  },", "    deliveryFee: Number,\n    promoCode: String,\n    discount: Number,\n    pointsUsed: Number,\n  },"],
]);

patch("backend/controllers/orderController.js", "PROMOS", [
  ['import Food from "../models/foodModel.js";', 'import Food from "../models/foodModel.js";\nimport { PROMOS } from "../config/promos.js";'],
  ["const DELIVERY_ZONES = { z1: 50, z2: 80, z3: 120 };", c("K1")],
  ["const { items, address, phone, note, zone } = req.body;", "const { items, address, phone, note, zone, promoCode, useReward, preview } = req.body;"],
  ["if (!items || items.length === 0) {", c("K2")],
  ["if (cleanPhone.length < 9) {", "if (!preview && cleanPhone.length < 9) {"],
  ["const totalAmount = subtotal + deliveryFee;", c("K3")],
  ["const order = await Order.create({", c("K4")],
  ["deliveryZone: zoneId,\n      deliveryFee,", "deliveryZone: zoneId,\n      deliveryFee: finalFee,\n      promoCode: appliedPromo,\n      discount,\n      pointsUsed,"],
]);

let cfg = fs.readFileSync("frontend/src/config.js", "utf8");
if (cfg.includes("MAX_ITEMS_PER_ORDER")) console.log("- already patched frontend/src/config.js");
else {
  fs.writeFileSync("frontend/src/config.js", cfg + "\n// Keep the same as MAX_ITEMS_PER_ORDER in backend/controllers/orderController.js\nexport const MAX_ITEMS_PER_ORDER = 8;\n");
  console.log("ok patched frontend/src/config.js");
}

patch("frontend/src/i18n/translations.js", "promoLabel", [
  ["  en: {\n", c("T_en") + "\n"],
  ["  am: {\n", c("T_am") + "\n"],
  ["  om: {\n", c("T_om") + "\n"],
]);

patch("frontend/src/pages/order/Order.jsx", "applyPromo", [
  ["import React, { useContext, useState } from 'react'", "import React, { useContext, useState, useEffect } from 'react'"],
  ["import { formatBirr, DELIVERY_ZONES, API_URL } from '../../config'", "import { formatBirr, DELIVERY_ZONES, API_URL, MAX_ITEMS_PER_ORDER } from '../../config'"],
  ["const [note, setNote] = useState('')", c("F1")],
  ["const deliveryFee = subtotal === 0 ? 0 : (DELIVERY_ZONES.find(z => z.id === zoneId)?.fee ?? DELIVERY_ZONES[0].fee)", c("F2")],
  ["const total = subtotal + deliveryFee", c("F3")],
  ["const handlePlaceOrder = async (e) => {", c("F4")],
  ["phone, note, zone: zoneId,", "phone, note, zone: zoneId, promoCode: promoInput, useReward: rewardOn,"],
  ['<div className="order-total final">', c("F5")],
  ['<button type="submit" disabled={loading}>', c("F6")],
]);

patch("frontend/src/pages/MyOrders/MyOrders.jsx", "points-banner", [
  ["const [loading, setLoading] = useState(true);", "const [loading, setLoading] = useState(true);\n  const [points, setPoints] = useState(null);"],
  ["setOrders(res.data);", c("M1")],
  ["<h2>{t('myOrders')}</h2>", c("M2")],
]);

patch("frontend/src/pages/cart/cart.jsx", "atCheckout", [
  ["{formatBirr(getTotalCartAmount() === 0 ? 0 : DELIVERY_FEE)}", "{t('atCheckout')}"],
  ["{formatBirr(getTotalCartAmount() === 0 ? 0 : getTotalCartAmount() + DELIVERY_FEE)}", "{formatBirr(getTotalCartAmount())}"],
]);

patch("admin/src/pages/Order/Order.jsx", "order.promoCode", [
  ["<p>Payment: {order.paymentId",
   "{order.promoCode && <p>Promo: {order.promoCode} (-{formatBirr(order.discount)})</p>}\n          {order.pointsUsed > 0 && <p>Reward points used: {order.pointsUsed} (free delivery)</p>}\n          <p>Payment: {order.paymentId"],
]);

console.log(failed ? "\nSome files were NOT patched. Send me ALL the lines above." : "\nAll done.");
