import fs from "node:fs";
const file = "frontend/src/components/Footer/Footer.jsx";
let t = fs.readFileSync(file, "utf8");
const crlf = t.includes("\r\n");
if (crlf) t = t.replace(/\r\n/g, "\n");
if (t.includes("cafeInfo")) { console.log("- already patched"); process.exit(0); }
const reps = [
  ["import logo_light from '../../assets/logo-light.png'", "import logo_light from '../../assets/logo-light.png'\nimport { CAFE } from '../../cafeInfo'"],
  ["<li>+251-XXX-XXX-XXX</li>", "<li>{CAFE.phone}</li>"],
  ["<li>cafelewi@gmail.com</li>", "<li>{CAFE.email}</li>"],
];
for (const [a, b] of reps) {
  if (!t.includes(a)) { console.log("x could not find: " + a.slice(0, 60)); process.exit(1); }
  t = t.replace(a, () => b);
}
if (crlf) t = t.replace(/\n/g, "\r\n");
fs.writeFileSync(file, t);
console.log("ok patched " + file);
