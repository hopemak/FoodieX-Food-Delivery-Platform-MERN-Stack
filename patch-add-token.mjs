import fs from "node:fs";
const file = "admin/src/pages/Add/Add.jsx";
let t = fs.readFileSync(file, "utf8");
const crlf = t.includes("\r\n");
if (crlf) t = t.replace(/\r\n/g, "\n");
if (t.includes("useAuth")) { console.log("- already patched"); process.exit(0); }
const reps = [
  ["import axios from 'axios'", "import axios from 'axios'\nimport { API_URL } from '../../config'\nimport { useAuth } from '../../context/AuthContext'"],
  ['const url = "http://localhost:5000"', "const url = API_URL\n  const { token } = useAuth()"],
  ['placeholder="$20"', 'placeholder="Price in Birr, e.g. 120"'],
];
for (const [a, b] of reps) {
  if (!t.includes(a)) { console.log("x could not find: " + a.slice(0, 60)); process.exit(1); }
  t = t.replace(a, () => b);
}
const re = /(`\$\{url\}\/api\/food\/add`,\s*formData)(\s*\))/;
if (!re.test(t)) { console.log("x could not find the axios.post call"); process.exit(1); }
t = t.replace(re, (m, a, b) => a + ",\n        { headers: { Authorization: `Bearer ${token}` } }" + b);
if (crlf) t = t.replace(/\n/g, "\r\n");
fs.writeFileSync(file, t);
console.log("ok patched " + file);
