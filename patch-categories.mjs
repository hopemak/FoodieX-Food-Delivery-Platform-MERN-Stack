import fs from "node:fs";
const file = "frontend/src/pages/menu/menu.jsx";
let t = fs.readFileSync(file, "utf8");
const crlf = t.includes("\r\n");
if (crlf) t = t.replace(/\r\n/g, "\n");
if (t.includes("CATEGORIES")) { console.log("- already patched"); process.exit(0); }
const reps = [
  ["import { menu_list } from '../../assets/assets';", "import { CATEGORIES } from '../../cafeInfo';"],
  ["{menu_list.map((item, index) => {", "{CATEGORIES.map((item, index) => {"],
  ['<img className={category === item.menu_name ? "active" : ""} src={item.menu_image} alt="" />',
   '<span className={category === item.menu_name ? "cat-icon active" : "cat-icon"}>{item.icon}</span>'],
  ["Choose from a diverse menu featuring a delectable array of dishes. Our mission is to satisfy your cravings and elevate your dining experience, one delicious meal at a time.",
   "Fresh coffee, tea, breakfast and more from Woliso Lewi Cafe. Pick a category to filter the menu."],
];
for (const [a, b] of reps) {
  if (!t.includes(a)) { console.log("x could not find: " + a.slice(0, 60)); process.exit(1); }
  t = t.replace(a, () => b);
}
if (crlf) t = t.replace(/\n/g, "\r\n");
fs.writeFileSync(file, t);
console.log("ok patched " + file);
