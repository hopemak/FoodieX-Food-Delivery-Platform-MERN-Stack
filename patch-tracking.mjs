import fs from "node:fs";
const file = "frontend/src/pages/MyOrders/MyOrders.jsx";
let t = fs.readFileSync(file, "utf8");
const crlf = t.includes("\r\n");
if (crlf) t = t.replace(/\r\n/g, "\n");
if (t.includes("order-track")) { console.log("- already patched"); process.exit(0); }
const reps = [
  ["    if (token) fetchOrders();\n  }, [token]);",
   "    if (token) fetchOrders();\n    // refresh every 15 seconds so customers see new statuses\n    const timer = token ? setInterval(fetchOrders, 15000) : null;\n    return () => { if (timer) clearInterval(timer); };\n  }, [token]);"],
  ['<div className="order-footer">',
   `{order.status !== 'cancelled' && (
              <div className="order-track">
                {['pending', 'confirmed', 'preparing', 'out for delivery', 'delivered'].map((s, i, arr) => (
                  <div key={s} className={\`track-step \${arr.indexOf(order.status) >= i ? 'done' : ''}\`}>
                    <span className="dot-step"></span>
                    <small>{t('status_' + s)}</small>
                  </div>
                ))}
              </div>
            )}
            <div className="order-footer">`],
];
for (const [a, b] of reps) {
  const n = t.split(a).length - 1;
  if (n !== 1) { console.log("x expected 1 match but found " + n + " for: " + a.slice(0, 60)); process.exit(1); }
  t = t.replace(a, () => b);
}
if (crlf) t = t.replace(/\n/g, "\r\n");
fs.writeFileSync(file, t);
console.log("ok patched " + file);
