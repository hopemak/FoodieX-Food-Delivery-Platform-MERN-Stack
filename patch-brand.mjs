import fs from "node:fs";
let failed = false;
function patch(file, marker, steps) {
  let t = fs.readFileSync(file, "utf8");
  const crlf = t.includes("\r\n");
  if (crlf) t = t.replace(/\r\n/g, "\n");
  if (t.includes(marker)) { console.log("- already patched " + file); return; }
  for (const [a, b] of steps) {
    if (!t.includes(a)) { console.log("x " + file + ": could not find: " + a.slice(0, 60)); failed = true; return; }
    t = t.replace(a, () => b);
  }
  if (crlf) t = t.replace(/\n/g, "\r\n");
  fs.writeFileSync(file, t);
  console.log("ok patched " + file);
}

patch("frontend/src/App.jsx", "brand.css", [
  ["import { useAuth } from './context/AuthContext'",
   "import { useAuth } from './context/AuthContext'\nimport './brand.css'"],
]);

patch("frontend/src/components/Footer/Footer.jsx", "logo_light", [
  ["import { assets } from '../../assets/assets'",
   "import { assets } from '../../assets/assets'\nimport logo_light from '../../assets/logo-light.png'"],
  ['<img src={assets.logo} alt="Tomato Logo" />', '<img src={logo_light} alt="Woliso Lewi Cafe" />'],
  ["Choose from a diverse menu featuring a delectable array of dishes crafted with the finest ingredients and culinary expertise. Our mission is to satisfy your cravings and elevate your dining experience, one delicious meal at a time.",
   "Fresh coffee, good food and warm hospitality from Woliso Lewi Cafe, delivered to your door."],
  ["<h2>COMPANY</h2>", "<h2>LEWI CAFE</h2>"],
  ["<li>+1-212-456-7890</li>", "<li>+251-XXX-XXX-XXX</li>"],
  ["<li>contact@tomato.com</li>", "<li>cafelewi@gmail.com</li>"],
  ["Copyright 2024 © Tomato.com - All Right Reserved.", "Copyright 2026 © Woliso Lewi Cafe - All Rights Reserved."],
]);

patch("frontend/index.html", "Lewi", [
  ['<link rel="icon" type="image/svg+xml" href="/vite.svg" />', '<link rel="icon" type="image/png" href="/favicon.png" />'],
  ["<title>food delivery app</title>", "<title>Woliso Lewi Cafe</title>"],
]);
console.log(failed ? "\nSome files were NOT patched. Send me the x lines." : "\nAll done.");
