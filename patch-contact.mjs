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
patch("frontend/src/App.jsx", "ContactSection", [
  ["import './brand.css'", "import './brand.css'\nimport ContactSection from './components/ContactSection/ContactSection'"],
  ["<Footer />", "<ContactSection />\n      <Footer />"],
]);
patch("frontend/src/components/Footer/Footer.jsx", "CAFE", [
  ["import logo_light from '../../assets/logo-light.png'", "import logo_light from '../../assets/logo-light.png'\nimport { CAFE } from '../../cafeInfo'"],
  ["<li>+251-XXX-XXX-XXX</li>", "<li>{CAFE.phone}</li>"],
  ["<li>cafelewi@gmail.com</li>", "<li>{CAFE.email}</li>"],
]);
patch("frontend/src/components/Navbar/Navbar.jsx", 'href="#contact"', [
  ['<a href="#footer" onClick', '<a href="#contact" onClick'],
]);
console.log(failed ? "\nSome files were NOT patched. Send me the x lines." : "\nAll done.");
