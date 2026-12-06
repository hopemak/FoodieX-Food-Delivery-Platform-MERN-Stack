import fs from "node:fs";

let failed = false;

function patch(file, marker, steps) {
  if (!fs.existsSync(file)) { console.log(`x ${file} not found`); failed = true; return; }
  let text = fs.readFileSync(file, "utf8");
  const crlf = text.includes("\r\n");
  if (crlf) text = text.replace(/\r\n/g, "\n");
  if (text.includes(marker)) { console.log(`- ${file} already patched, skipped`); return; }
  for (const [from, to, all] of steps) {
    const found = from instanceof RegExp ? from.test(text) : text.includes(from);
    if (!found) { console.log(`x ${file}: could not find: ${String(from).slice(0, 80)}`); failed = true; return; }
    text = from instanceof RegExp ? text.replace(from, to) : all ? text.split(from).join(to) : text.replace(from, () => to);
  }
  if (crlf) text = text.replace(/\n/g, "\r\n");
  fs.writeFileSync(file, text);
  console.log(`ok patched ${file}`);
}

function create(file, content) {
  fs.writeFileSync(file, content);
  console.log(`ok wrote ${file}`);
}

// ---------- shared settings ----------
create("frontend/src/config.js",
`export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
export const ADMIN_URL = import.meta.env.VITE_ADMIN_URL || "http://localhost:5174";
`);
create("admin/src/config.js",
`export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
export const SITE_URL = import.meta.env.VITE_SITE_URL || "http://localhost:5173";
`);

// ---------- fixed ports so the two sites can find each other ----------
patch("frontend/vite.config.js", "strictPort", [
  ["plugins: [react()],", "plugins: [react()],\n  server: { port: 5173, strictPort: true },"],
]);
patch("admin/vite.config.js", "strictPort", [
  ["plugins: [react()],", "plugins: [react()],\n  server: { port: 5174, strictPort: true },"],
]);

// ---------- customer site ----------
patch("frontend/src/context/AuthContext.jsx", "API_URL", [
  ['import axios from "axios";', 'import axios from "axios";\nimport { API_URL } from "../config";'],
  ['"http://localhost:5000/api/user/profile"', "`${API_URL}/api/user/profile`"],
  ['"http://localhost:5000/api/user/login"', "`${API_URL}/api/user/login`"],
  ['"http://localhost:5000/api/user/register"', "`${API_URL}/api/user/register`"],
  ["const { token, user } = response.data;", "const { token, ...user } = response.data;", true],
  ["return { success: true };", "return { success: true, token, isAdmin: !!user.isAdmin };", true],
]);

patch("frontend/src/components/LoginPopup/LoginPopup.jsx", "ADMIN_URL", [
  ["import { useAuth } from '../../context/AuthContext'",
   "import { useAuth } from '../../context/AuthContext'\nimport { ADMIN_URL } from '../../config'"],
  ["setTimeout(() => setShowLogin(false), 2000)",
   "if (result.isAdmin) {\n        window.location.href = `${ADMIN_URL}/#token=${result.token}`\n        return\n      }\n      setTimeout(() => setShowLogin(false), 2000)"],
]);

patch("frontend/src/App.jsx", "?login=1", [
  ["import React, { useState } from 'react'", "import React, { useState, useEffect } from 'react'"],
  ["const location = useLocation()",
   "const location = useLocation()\n\n  // The admin panel sends people here with ?login=1 when they need to sign in\n  useEffect(() => {\n    if (new URLSearchParams(location.search).get('login')) setShowLogin(true)\n  }, [location.search])"],
]);

patch("frontend/src/components/Navbar/Navbar.jsx", "ADMIN_URL", [
  ["import { useAuth } from '../../context/AuthContext';",
   "import { useAuth } from '../../context/AuthContext';\nimport { ADMIN_URL } from '../../config';"],
  ["const { user, logout } = useAuth();", "const { user, token, logout } = useAuth();"],
  ['<button onClick={handleLogout} className="logout-btn">Logout</button>',
   '{user.isAdmin && (\n              <a href={`${ADMIN_URL}/#token=${token}`} className="my-orders-link">Admin Panel</a>\n            )}\n            <button onClick={handleLogout} className="logout-btn">Logout</button>'],
]);

// ---------- admin panel ----------
patch("admin/src/context/AuthContext.jsx", "SITE_URL", [
  ['import axios from "axios";',
   'import axios from "axios";\nimport { API_URL, SITE_URL } from "../config";\n\n' +
   "// The shared login lives on the customer site. It sends admins here with #token=...\n" +
   'const handoffToken = new URLSearchParams(window.location.hash.slice(1)).get("token");\n' +
   "if (handoffToken) {\n" +
   '  localStorage.setItem("token", handoffToken);\n' +
   '  window.history.replaceState(null, "", window.location.pathname);\n' +
   "}"],
  ['"http://localhost:5000/api/user/profile"', "`${API_URL}/api/user/profile`"],
  ['"http://localhost:5000/api/user/login"', "`${API_URL}/api/user/login`"],
  ['"http://localhost:5000/api/user/register"', "`${API_URL}/api/user/register`"],
  ["setUser(response.data);\n      } catch (error) {\n        console.error(\"Failed to load user\", error);\n        localStorage.removeItem(\"token\");\n        setToken(null);",
   "if (!response.data.isAdmin) {\n          localStorage.removeItem(\"token\");\n          setToken(null);\n          window.location.href = `${SITE_URL}/`;\n          return;\n        }\n        setUser(response.data);\n      } catch (error) {\n        console.error(\"Failed to load user\", error);\n        localStorage.removeItem(\"token\");\n        setToken(null);\n        window.location.href = `${SITE_URL}/?login=1`;"],
  ["delete axios.defaults.headers.common[\"Authorization\"];\n  };\n\n  const value",
   "delete axios.defaults.headers.common[\"Authorization\"];\n    window.location.href = `${SITE_URL}/`;\n  };\n\n  const value"],
]);

patch("admin/src/App.jsx", "GoToSiteLogin", [
  ["import React from 'react'", "import React, { useEffect } from 'react'"],
  ["import Login from './pages/Login/Login'\n", "import { SITE_URL } from './config'\n"],
  ["const ProtectedRoute =",
   "// No login form here: everyone signs in on the customer site, admins are sent back to this panel.\nconst GoToSiteLogin = () => {\n  const { token } = useAuth()\n  useEffect(() => {\n    if (!token) window.location.href = `${SITE_URL}/?login=1`\n  }, [token])\n  return token ? <Navigate to=\"/list\" replace /> : null\n}\n\nconst ProtectedRoute ="],
  [/<Route path="\/login" element=\{.*\} \/>/, '<Route path="/login" element={<GoToSiteLogin />} />'],
]);

patch("admin/src/components/Navbar/Navbar.jsx", "useAuth", [
  ["import { assets } from '../../assets/assets'",
   "import { assets } from '../../assets/assets'\nimport { useAuth } from '../../context/AuthContext'"],
  ["const Navbar = () => {\n  return (", "const Navbar = () => {\n  const { logout } = useAuth()\n  return ("],
  ["<img className='profile' src={assets.profile_image} alt=\"\" />",
   "<img className='profile' src={assets.profile_image} alt=\"Log out\" title=\"Click to log out\" onClick={logout} style={{ cursor: 'pointer' }} />"],
]);

// ---------- filename-case fixes (Windows ignores case, Vercel/Render do not) ----------
patch("frontend/src/components/Footer/Footer.jsx", './footer.css', [
  ["./Footer.css", "./footer.css"],
]);
patch("frontend/src/pages/placeorder/placeorder.jsx", './placeorder.css', [
  ["./placeOrder.css", "./placeorder.css"],
]);

console.log(failed ? "\nSome files could NOT be patched. Copy the x lines above and send them to me." : "\nAll done.");
