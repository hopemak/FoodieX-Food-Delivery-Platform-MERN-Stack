import fs from "node:fs";
let failed = false;
function patch(file, steps) {
  if (!fs.existsSync(file)) { console.log("x " + file + " not found"); failed = true; return; }
  let t = fs.readFileSync(file, "utf8");
  const crlf = t.includes("\r\n");
  if (crlf) t = t.replace(/\r\n/g, "\n");
  if (t.includes("useLang")) { console.log("- already patched " + file); return; }
  for (const [a, b] of steps) {
    if (!t.includes(a)) { console.log("x " + file + ": could not find: " + a.slice(0, 70)); failed = true; return; }
    t = t.replace(a, () => b);
  }
  if (crlf) t = t.replace(/\n/g, "\r\n");
  fs.writeFileSync(file, t);
  console.log("ok patched " + file);
}
const IMP = "import { useLang } from '../../i18n/LanguageContext'";

patch("frontend/src/App.jsx", [
  ["import './brand.css'", "import './brand.css'\nimport { LanguageProvider, useLang } from './i18n/LanguageContext'"],
  ["    <>\n      {showLogin", "    <LanguageProvider>\n      {showLogin"],
  ["<Footer />\n    </>", "<Footer />\n    </LanguageProvider>"],
]);

patch("frontend/src/components/Navbar/Navbar.jsx", [
  ["import { ADMIN_URL } from '../../config';", "import { ADMIN_URL } from '../../config';\n" + IMP + ";"],
  ["const { user, token, logout } = useAuth();", "const { user, token, logout } = useAuth();\n  const { t, lang, setLang } = useLang();"],
  [">Home</Link>", ">{t('home')}</Link>"],
  [">Menu</a>", ">{t('menu')}</a>"],
  [">Mobile App</a>", ">{t('mobileApp')}</a>"],
  [">Contact Us</a>", ">{t('contactUs')}</a>"],
  ['placeholder="Search food..."', "placeholder={t('search')}"],
  [">My Orders</Link>", ">{t('myOrders')}</Link>"],
  [">Admin Panel</a>", ">{t('adminPanel')}</a>"],
  [">Logout</button>", ">{t('logout')}</button>"],
  [">Sign In</button>", ">{t('signIn')}</button>"],
  ['<div className="navbar-right">', '<div className="navbar-right">\n        <select className="lang-select" value={lang} onChange={(e) => setLang(e.target.value)}>\n          <option value="en">English</option>\n          <option value="am">አማርኛ</option>\n          <option value="om">Afaan Oromoo</option>\n        </select>'],
]);

patch("frontend/src/pages/menu/menu.jsx", [
  ["import { menu_list } from '../../assets/assets';", "import { menu_list } from '../../assets/assets';\n" + IMP.replace("'../../i18n", "'../../i18n") + ";"],
  ["const Menu = ({ category, setCategory }) => {", "const Menu = ({ category, setCategory }) => {\n  const { t } = useLang();"],
  ["<h1>Explore our menu</h1>", "<h1>{t('exploreMenu')}</h1>"],
  ["Choose from a diverse menu featuring a delectable array of dishes. Our mission is to satisfy your cravings and elevate your dining experience, one delicious meal at a time.</p>", "{t('exploreText')}</p>"],
]);

patch("frontend/src/components/FoodDisplay/FoodDisplay.jsx", [
  ["import FoodItem from '../FoodItem/FoodItem'", "import FoodItem from '../FoodItem/FoodItem'\nimport { useLang } from '../../i18n/LanguageContext'"],
  ["const { food_list, search } = useContext(StoreContext);", "const { food_list, search } = useContext(StoreContext);\n  const { t } = useLang();"],
  ["<h2>Top dishes near you</h2>", "<h2>{t('topDishes')}</h2>"],
]);

patch("frontend/src/pages/cart/cart.jsx", [
  ["import { formatBirr, DELIVERY_FEE } from '../../config'", "import { formatBirr, DELIVERY_FEE } from '../../config'\n" + IMP],
  ["const { user } = useAuth()", "const { user } = useAuth()\n  const { t } = useLang()"],
  ["<p>Items</p>", "<p>{t('items')}</p>"],
  ["<p>Title</p>", "<p>{t('title')}</p>"],
  ["<p>Price</p>", "<p>{t('price')}</p>"],
  ["<p>Quantity</p>", "<p>{t('quantity')}</p>"],
  ["<p>Total</p>", "<p>{t('total')}</p>"],
  ["<p>Remove</p>", "<p>{t('remove')}</p>"],
  ["<h2>Cart Totals</h2>", "<h2>{t('cartTotals')}</h2>"],
  ["<p>Subtotal</p>", "<p>{t('subtotal')}</p>"],
  ["<p>Delivery Fee</p>", "<p>{t('deliveryFee')}</p>"],
  ["<b>Total</b>", "<b>{t('total')}</b>"],
  ["PROCEED TO CHECKOUT</button>", "{t('proceed')}</button>"],
]);

patch("frontend/src/pages/order/Order.jsx", [
  ["import { formatBirr, DELIVERY_FEE, API_URL } from '../../config'", "import { formatBirr, DELIVERY_FEE, API_URL } from '../../config'\n" + IMP],
  ["const { user, loading: authLoading } = useAuth()", "const { user, loading: authLoading } = useAuth()\n  const { t } = useLang()"],
  ["<h2>Checkout</h2>", "<h2>{t('checkout')}</h2>"],
  ["<h3>Order Summary</h3>", "<h3>{t('orderSummary')}</h3>"],
  ["<span>Subtotal</span>", "<span>{t('subtotal')}</span>"],
  ["<span>Delivery Fee</span>", "<span>{t('deliveryFee')}</span>"],
  ["<span>Total</span>", "<span>{t('total')}</span>"],
  ["<h3>Delivery Address</h3>", "<h3>{t('deliveryAddress')}</h3>"],
  ['placeholder="Street"', "placeholder={t('street')}"],
  ['placeholder="City"', "placeholder={t('city')}"],
  ['placeholder="Postal Code"', "placeholder={t('postal')}"],
  ['placeholder="Country"', "placeholder={t('country')}"],
  ["{loading ? 'Placing Order...' : `Place Order (${formatBirr(total)})`}", "{loading ? t('placing') : `${t('placeOrder')} (${formatBirr(total)})`}"],
  ['<p className="payment-note">Payment will be collected on delivery.</p>', '<p className="payment-note">{t(\'codNote\')}</p>'],
]);

patch("frontend/src/pages/MyOrders/MyOrders.jsx", [
  ["import { formatBirr, API_URL } from '../../config';", "import { formatBirr, API_URL } from '../../config';\n" + IMP + ";"],
  ["const { token } = useAuth();", "const { token } = useAuth();\n  const { t } = useLang();"],
  ["return statusMap[status] || status;", "return statusMap[status] ? statusMap[status].split(' ')[0] + ' ' + t('status_' + status) : status;"],
  ["<h2>My Orders</h2>", "<h2>{t('myOrders')}</h2>"],
  ["Order #{order._id.slice(-6)}", "{t('order')} #{order._id.slice(-6)}"],
  ["Total: {formatBirr(order.totalAmount)}", "{t('total')}: {formatBirr(order.totalAmount)}"],
]);

patch("frontend/src/components/Footer/Footer.jsx", [
  ["import './footer.css'", "import './footer.css'\nimport { useLang } from '../../i18n/LanguageContext'"],
  ["const Footer = () => {", "const Footer = () => {\n  const { t } = useLang()"],
  ["<h2>GET IN TOUCH</h2>", "<h2>{t('getInTouch')}</h2>"],
  ["<li>Home</li>", "<li>{t('home')}</li>"],
  ["<li>About us</li>", "<li>{t('aboutUs')}</li>"],
  ["<li>Delivery</li>", "<li>{t('delivery')}</li>"],
  ["<li>Privacy policy</li>", "<li>{t('privacy')}</li>"],
]);

console.log(failed ? "\nSome files were NOT patched. Send me the x lines." : "\nAll done.");
