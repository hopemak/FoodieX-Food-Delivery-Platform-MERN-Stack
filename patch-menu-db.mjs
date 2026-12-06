import fs from "node:fs";
const file = "frontend/src/context/StoreContext.jsx";
let t = fs.readFileSync(file, "utf8");
const crlf = t.includes("\r\n");
if (crlf) t = t.replace(/\r\n/g, "\n");
if (t.includes("API_URL")) { console.log("already patched"); process.exit(0); }

const reps = [
  ['import { createContext, useState } from "react";',
   'import { createContext, useState, useEffect } from "react";\nimport axios from "axios";\nimport { API_URL } from "../config";'],
  ['import { food_list } from "../assets/assets";',
   'import { food_list as static_food_list } from "../assets/assets";'],
  ['const [cartItems, setCartItems] = useState({});',
   `const [cartItems, setCartItems] = useState({});

    // Menu comes from the database; the static list is only a fallback
    const [food_list, setFoodList] = useState(static_food_list);
    useEffect(() => {
        axios.get(\`\${API_URL}/api/food/list\`)
            .then((res) => {
                const items = res.data.data || res.data;
                if (Array.isArray(items) && items.length > 0) {
                    setFoodList(items.map((f) => ({
                        ...f,
                        image: f.image && !String(f.image).startsWith("http") && !String(f.image).startsWith("/")
                            ? \`\${API_URL}/images/\${f.image}\`
                            : f.image,
                    })));
                }
            })
            .catch((err) => console.error("Could not load menu", err));
    }, []);`],
];
for (const [a, b] of reps) {
  if (!t.includes(a)) { console.log("x could not find: " + a.slice(0, 60)); process.exit(1); }
  t = t.replace(a, () => b);
}
// remove the noisy debug log
t = t.replace('        console.log("Current Total:", totalAmount);\n', "");
if (crlf) t = t.replace(/\n/g, "\r\n");
fs.writeFileSync(file, t);
console.log("ok patched " + file);
