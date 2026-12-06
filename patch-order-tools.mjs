import fs from "node:fs";
const file = "admin/src/pages/Order/Order.jsx";
let t = fs.readFileSync(file, "utf8");
const crlf = t.includes("\r\n");
if (crlf) t = t.replace(/\r\n/g, "\n");
if (t.includes("visibleOrders")) { console.log("- already patched"); process.exit(0); }
const rd = (f) => fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n").replace(/\n$/, "");
const reps = [
  ["const { token } = useAuth()", rd("admin/.chunk-state.txt")],
  ['  return (\n    <div className="order add">', rd("admin/.chunk-logic.txt")],
  ["{orders.map(order => (", rd("admin/.chunk-tools.txt")],
  ["</select>", '</select>\n          <button type="button" className="print-btn" onClick={() => printOrder(order)}>Print</button>'],
];
for (const [a, b] of reps) {
  const n = t.split(a).length - 1;
  if (n !== 1) { console.log("x expected 1 match but found " + n + " for: " + a.slice(0, 60)); process.exit(1); }
  t = t.replace(a, () => b);
}
if (crlf) t = t.replace(/\n/g, "\r\n");
fs.writeFileSync(file, t);
console.log("ok patched " + file);
