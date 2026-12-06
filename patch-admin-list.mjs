import fs from "node:fs";
const file = "admin/src/pages/List/List.jsx";
let t = fs.readFileSync(file, "utf8");
const crlf = t.includes("\r\n");
if (crlf) t = t.replace(/\r\n/g, "\n");
if (t.includes("useAuth")) { console.log("- already patched"); process.exit(0); }
const reps = [
  ["import axios from 'axios'", "import axios from 'axios'\nimport { API_URL, formatBirr } from '../../config'\nimport { useAuth } from '../../context/AuthContext'"],
  ['const url = "http://localhost:5000" // Ensure this matches your backend port', "const url = API_URL\n  const { token } = useAuth()"],
  ["{ id: foodId });", "{ id: foodId }, { headers: { Authorization: `Bearer ${token}` } });"],
  ["<p>${item.price}</p>", "<p>{formatBirr(item.price)}</p>"],
];
for (const [a, b] of reps) {
  if (!t.includes(a)) { console.log("x could not find: " + a.slice(0, 60)); process.exit(1); }
  t = t.replace(a, () => b);
}
if (crlf) t = t.replace(/\n/g, "\r\n");
fs.writeFileSync(file, t);
console.log("ok patched " + file);
