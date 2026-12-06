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

patch("frontend/src/pages/cart/cart.jsx", "formatBirr", [
  ["import { useAuth } from '../../context/AuthContext'",
   "import { useAuth } from '../../context/AuthContext'\nimport { formatBirr, DELIVERY_FEE } from '../../config'"],
  ["<p>${item.price}</p>", "<p>{formatBirr(item.price)}</p>"],
  ["<p>${item.price * cartItems[item._id]}</p>", "<p>{formatBirr(item.price * cartItems[item._id])}</p>"],
  ["<p>${getTotalCartAmount()}</p>", "<p>{formatBirr(getTotalCartAmount())}</p>"],
  ["<p>${getTotalCartAmount() === 0 ? 0 : 2}</p>", "<p>{formatBirr(getTotalCartAmount() === 0 ? 0 : DELIVERY_FEE)}</p>"],
  ["<b>${getTotalCartAmount() === 0 ? 0 : getTotalCartAmount() + 2}</b>",
   "<b>{formatBirr(getTotalCartAmount() === 0 ? 0 : getTotalCartAmount() + DELIVERY_FEE)}</b>"],
]);

patch("frontend/src/components/FoodItem/FoodItem.jsx", "formatBirr", [
  ["import { assets } from '../../assets/assets'",
   "import { assets } from '../../assets/assets'\nimport { formatBirr } from '../../config'"],
  ['<p className="food-item-price">${price}</p>', '<p className="food-item-price">{formatBirr(price)}</p>'],
]);
console.log(failed ? "\nSome files were NOT patched. Send me the x lines." : "\nAll done.");
