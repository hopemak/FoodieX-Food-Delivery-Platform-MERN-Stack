import fs from "node:fs";
let failed = false;
function patch(file, marker, steps) {
  let t = fs.readFileSync(file, "utf8");
  const crlf = t.includes("\r\n");
  if (crlf) t = t.replace(/\r\n/g, "\n");
  if (t.includes(marker)) { console.log("- already patched " + file); return; }
  for (const [a, b] of steps) {
    if (!t.includes(a)) { console.log("x " + file + ": could not find: " + a.slice(0, 70)); failed = true; return; }
    t = t.replace(a, () => b);
  }
  if (crlf) t = t.replace(/\n/g, "\r\n");
  fs.writeFileSync(file, t);
  console.log("ok patched " + file);
}

patch("admin/src/components/Navbar/Navbar.jsx", "lewiLogo", [
  ["import { useAuth } from '../../context/AuthContext'", "import { useAuth } from '../../context/AuthContext'\nimport lewiLogo from '../../assets/lewi-logo.png'"],
  ["<img className='logo' src={assets.logo} alt=\"\" />",
   "<div className=\"brand\">\n        <img className='logo' src={lewiLogo} alt=\"Lewi Cafe\" />\n        <span className=\"brand-name\">Woliso Lewi Cafe <small>Admin</small></span>\n      </div>"],
]);

patch("admin/src/pages/Order/Order.jsx", "stat-cards", [
  ["<h3>Orders</h3>",
   `<h3>Orders</h3>
      {(() => {
        const today = new Date().toDateString()
        const counted = orders.filter(o => o.status !== 'cancelled')
        const sales = counted.reduce((s, o) => s + (o.totalAmount || 0), 0)
        const todayCount = orders.filter(o => new Date(o.createdAt).toDateString() === today).length
        const pending = orders.filter(o => o.status === 'pending').length
        return (
          <div className="stat-cards">
            <div className="stat-card"><span>All orders</span><b>{orders.length}</b></div>
            <div className="stat-card warn"><span>Pending</span><b>{pending}</b></div>
            <div className="stat-card"><span>Today</span><b>{todayCount}</b></div>
            <div className="stat-card good"><span>Sales</span><b>{formatBirr(sales)}</b></div>
          </div>
        )
      })()}`],
  ['<div key={order._id} className="order-item">',
   "<div key={order._id} className={`order-item st-${String(order.status).replace(/ /g, '-')}`}>"],
  ["<p>Status: {order.status}</p>",
   "<p>Status: <span className={`status-pill sp-${String(order.status).replace(/ /g, '-')}`}>{order.status}</span></p>"],
]);

console.log(failed ? "\nSome files were NOT patched. Send me the x lines." : "\nAll done.");
