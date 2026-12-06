import fs from "node:fs";
const file = "admin/src/pages/Order/Order.jsx";
let t = fs.readFileSync(file, "utf8");
const crlf = t.includes("\r\n");
if (crlf) t = t.replace(/\r\n/g, "\n");
if (t.includes("formatBirr")) { console.log("- already patched"); process.exit(0); }
const reps = [
  ["import { useAuth } from '../../context/AuthContext'",
   "import { useAuth } from '../../context/AuthContext'\nimport { API_URL, formatBirr } from '../../config'"],
  ["url = 'http://localhost:5000'", "url = API_URL"],
  ["<p>Customer: {order.user?.name || 'Unknown'}</p>",
   `<p>Customer: {order.user?.name || 'Unknown'} {order.user?.email ? '(' + order.user.email + ')' : ''}</p>
          <p>Date: {new Date(order.createdAt).toLocaleString()}</p>
          <p>Items:</p>
          <ul>
            {order.items.map((it, i) => (
              <li key={i}>{it.name} x{it.quantity} - {formatBirr(it.price * it.quantity)}</li>
            ))}
          </ul>
          <p>Address: {[order.address?.street, order.address?.city, order.address?.postalCode, order.address?.country].filter(Boolean).join(', ')}</p>
          <p>Payment: {order.paymentId === 'cash-on-delivery' ? 'Cash on delivery' : order.paymentId} ({order.paymentStatus})</p>`],
  ["<p>Total: ${order.totalAmount}</p>", "<p><b>Total: {formatBirr(order.totalAmount)}</b></p>"],
  ['<option value="delivered">Delivered</option>',
   `<option value="preparing">Preparing</option>
            <option value="out for delivery">Out for delivery</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>`],
];
for (const [a, b] of reps) {
  if (!t.includes(a)) { console.log("x could not find: " + a.slice(0, 60)); process.exit(1); }
  t = t.replace(a, () => b);
}
if (crlf) t = t.replace(/\n/g, "\r\n");
fs.writeFileSync(file, t);
console.log("ok patched " + file);
