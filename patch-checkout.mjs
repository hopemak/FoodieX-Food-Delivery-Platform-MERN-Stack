import fs from "node:fs";
const file = "frontend/src/pages/order/Order.jsx";
let t = fs.readFileSync(file, "utf8");
const crlf = t.includes("\r\n");
if (crlf) t = t.replace(/\r\n/g, "\n");
if (t.includes("formatBirr")) { console.log("- already patched"); process.exit(0); }
const reps = [
  ["import axios from 'axios'", "import axios from 'axios'\nimport { formatBirr, DELIVERY_FEE, API_URL } from '../../config'"],
  ["subtotal === 0 ? 0 : 2", "subtotal === 0 ? 0 : DELIVERY_FEE"],
  ["'http://localhost:5000/api/orders'", "`${API_URL}/api/orders`"],
  ["<span>${(item.price * cartItems[item._id]).toFixed(2)}</span>", "<span>{formatBirr(item.price * cartItems[item._id])}</span>"],
  ["<span>${subtotal.toFixed(2)}</span>", "<span>{formatBirr(subtotal)}</span>"],
  ["<span>${deliveryFee.toFixed(2)}</span>", "<span>{formatBirr(deliveryFee)}</span>"],
  ["<span>${total.toFixed(2)}</span>", "<span>{formatBirr(total)}</span>"],
  ["`Place Order ($${total.toFixed(2)})`", "`Place Order (${formatBirr(total)})`"],
  ["country: ''", "country: 'Ethiopia'"],
];
for (const [a, b] of reps) {
  if (!t.includes(a)) { console.log("x could not find: " + a.slice(0, 60)); process.exit(1); }
  t = t.replace(a, () => b);
}
if (crlf) t = t.replace(/\n/g, "\r\n");
fs.writeFileSync(file, t);
console.log("ok patched " + file);
