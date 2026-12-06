import fs from "node:fs";
let failed = false;
function patch(file, marker, steps, optional = false) {
  if (!fs.existsSync(file)) { console.log("x " + file + " not found"); failed = true; return; }
  let t = fs.readFileSync(file, "utf8");
  const crlf = t.includes("\r\n");
  if (crlf) t = t.replace(/\r\n/g, "\n");
  if (t.includes(marker)) { console.log("- already patched " + file); return; }
  for (const [a, b] of steps) {
    const n = t.split(a).length - 1;
    if (n !== 1) {
      if (optional) { console.log("- skipped optional part of " + file); return; }
      console.log("x " + file + ": expected 1 match, found " + n + " for: " + a.slice(0, 70)); failed = true; return;
    }
    t = t.replace(a, () => b);
  }
  if (crlf) t = t.replace(/\n/g, "\r\n");
  fs.writeFileSync(file, t);
  console.log("ok patched " + file);
}

// ---- backend: order model ----
patch("backend/models/order.js", "deliveryZone", [
  ["      country: String,\n    },\n  },",
   "      country: String,\n    },\n    phone: String,\n    note: String,\n    deliveryZone: String,\n    deliveryFee: Number,\n  },"],
]);

// ---- backend: controller ----
patch("backend/controllers/orderController.js", "DELIVERY_ZONES", [
  ["const DELIVERY_FEE = Number(process.env.DELIVERY_FEE) || 50;",
   "// Delivery fee by distance (Birr). Keep the same ids and fees as DELIVERY_ZONES in frontend/src/config.js\nconst DELIVERY_ZONES = { z1: 50, z2: 80, z3: 120 };"],
  ["const { items, address } = req.body;", "const { items, address, phone, note, zone } = req.body;"],
  ["    // Prices and total are calculated here",
   `    const cleanPhone = String(phone || "").replace(/[^0-9+]/g, "").slice(0, 15);
    if (cleanPhone.length < 9) {
      return res.status(400).json({ message: "Please enter a valid phone number." });
    }
    const zoneId = DELIVERY_ZONES[zone] !== undefined ? zone : "z1";
    const deliveryFee = DELIVERY_ZONES[zoneId];

    // Prices and total are calculated here`],
  ["const totalAmount = subtotal + DELIVERY_FEE;", "const totalAmount = subtotal + deliveryFee;"],
  ['paymentId: "cash-on-delivery",',
   'paymentId: "cash-on-delivery",\n      phone: cleanPhone,\n      note: String(note || "").slice(0, 300),\n      deliveryZone: zoneId,\n      deliveryFee,'],
]);

// ---- frontend: settings ----
let cfg = fs.readFileSync("frontend/src/config.js", "utf8");
if (cfg.includes("DELIVERY_ZONES")) console.log("- already patched frontend/src/config.js");
else {
  cfg += `
// Delivery fee by distance (Birr). Keep the same ids and fees as DELIVERY_ZONES in backend/controllers/orderController.js
export const DELIVERY_ZONES = [
  { id: "z1", label: "Within 3 km", fee: 50 },
  { id: "z2", label: "3 - 6 km", fee: 80 },
  { id: "z3", label: "6 - 9 km", fee: 120 },
];
`;
  fs.writeFileSync("frontend/src/config.js", cfg);
  console.log("ok patched frontend/src/config.js");
}

// ---- frontend: translations ----
patch("frontend/src/i18n/translations.js", "phoneLabel", [
  ["  en: {\n", '  en: {\n    zoneLabel: "Delivery area", phoneLabel: "Phone number", noteLabel: "Special instructions (optional)",\n'],
  ["  am: {\n", '  am: {\n    zoneLabel: "የማድረሻ አካባቢ", phoneLabel: "ስልክ ቁጥር", noteLabel: "ልዩ መመሪያ (አማራጭ)",\n'],
  ["  om: {\n", '  om: {\n    zoneLabel: "Naannoo Geessuu", phoneLabel: "Lakkoofsa bilbilaa", noteLabel: "Ajaja addaa (filannoo)",\n'],
]);

// ---- frontend: checkout page ----
patch("frontend/src/pages/order/Order.jsx", "zoneId", [
  ["import { formatBirr, DELIVERY_FEE, API_URL } from '../../config'", "import { formatBirr, DELIVERY_ZONES, API_URL } from '../../config'"],
  ["  const [loading, setLoading] = useState(false)",
   "  const [loading, setLoading] = useState(false)\n  const [zoneId, setZoneId] = useState(DELIVERY_ZONES[0].id)\n  const [phone, setPhone] = useState('')\n  const [note, setNote] = useState('')"],
  ["const deliveryFee = subtotal === 0 ? 0 : DELIVERY_FEE",
   "const deliveryFee = subtotal === 0 ? 0 : (DELIVERY_ZONES.find(z => z.id === zoneId)?.fee ?? DELIVERY_ZONES[0].fee)"],
  ["paymentId: 'manual',", "phone, note, zone: zoneId,\n        paymentId: 'manual',"],
  ["        <button type=\"submit\" disabled={loading}>",
   `        <select value={zoneId} onChange={(e) => setZoneId(e.target.value)} required>
          {DELIVERY_ZONES.map(z => (
            <option key={z.id} value={z.id}>{t('zoneLabel')}: {z.label} ({formatBirr(z.fee)})</option>
          ))}
        </select>
        <input type="tel" placeholder={t('phoneLabel')} value={phone} onChange={(e) => setPhone(e.target.value)} required />
        <textarea placeholder={t('noteLabel')} value={note} onChange={(e) => setNote(e.target.value)} rows="3" maxLength="300" />

        <button type="submit" disabled={loading}>`],
]);

// ---- admin: orders page ----
patch("admin/src/pages/Order/Order.jsx", "order.phone", [
  ["<p>Payment: {order.paymentId",
   "<p>Phone: <b>{order.phone || '-'}</b></p>\n          {order.deliveryZone && <p>Delivery area: {order.deliveryZone} ({formatBirr(order.deliveryFee)})</p>}\n          {order.note && <p>Note: <i>{order.note}</i></p>}\n          <p>Payment: {order.paymentId"],
]);
patch("admin/src/pages/Order/Order.jsx", "esc(order.phone", [
  ["<p>Address: ${esc(addr)}</p>", "<p>Address: ${esc(addr)}</p>\n      <p>Phone: ${esc(order.phone || '-')}</p>\n      ${order.note ? '<p>Note: ' + esc(order.note) + '</p>' : ''}"],
], true);

console.log(failed ? "\nSome parts were NOT patched. Send me the x lines." : "\nAll done.");
