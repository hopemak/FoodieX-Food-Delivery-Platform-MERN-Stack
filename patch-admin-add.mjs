import fs from "node:fs";
const file = "admin/src/pages/Add/Add.jsx";
let t = fs.readFileSync(file, "utf8");
const crlf = t.includes("\r\n");
if (crlf) t = t.replace(/\r\n/g, "\n");
if (t.includes("API_URL")) { console.log("- already patched"); process.exit(0); }
const options = ["Salad","Rolls","Deserts","Sandwich","Cake","Pure Veg","Pasta","Noodles"]
  .map((c) => `              <option value="${c}">${c}</option>\n`).join("");
const newOptions = ["Coffee","Tea","Breakfast","Juice","Pastry","Fast Food"]
  .map((c) => `              <option value="${c}">${c}</option>\n`).join("");
const reps = [
  ["import axios from 'axios'", "import axios from 'axios'\nimport { API_URL } from '../../config'"],
  ['const url = "http://localhost:5000"', "const url = API_URL"],
  [options, newOptions],
  ['placeholder="$20"', 'placeholder="Price in Birr, e.g. 120"'],
];
for (const [a, b] of reps) {
  if (!t.includes(a)) { console.log("x could not find: " + a.slice(0, 60)); process.exit(1); }
  t = t.replace(a, () => b);
}
t = t.split('category: "Salad"').join('category: "Coffee"');
if (crlf) t = t.replace(/\n/g, "\r\n");
fs.writeFileSync(file, t);
console.log("ok patched " + file);
