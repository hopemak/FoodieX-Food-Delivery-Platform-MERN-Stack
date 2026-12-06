import fs from "node:fs";
const file = "frontend/src/pages/MyOrders/MyOrders.jsx";
let t = fs.readFileSync(file, "utf8");
const crlf = t.includes("\r\n");
if (crlf) t = t.replace(/\r\n/g, "\n");
if (t.includes("formatBirr")) { console.log("- already patched"); process.exit(0); }
const reps = [
  ["import './MyOrders.css';", "import './MyOrders.css';\nimport { formatBirr, API_URL } from '../../config';"],
  ["'http://localhost:5000/api/orders/my-orders'", "`${API_URL}/api/orders/my-orders`"],
  ["<span>${item.price * item.quantity}</span>", "<span>{formatBirr(item.price * item.quantity)}</span>"],
  ["Total: ${order.totalAmount}", "Total: {formatBirr(order.totalAmount)}"],
];
for (const [a, b] of reps) {
  if (!t.includes(a)) { console.log("x could not find: " + a.slice(0, 60)); process.exit(1); }
  t = t.replace(a, () => b);
}
if (crlf) t = t.replace(/\n/g, "\r\n");
fs.writeFileSync(file, t);
console.log("ok patched " + file);
