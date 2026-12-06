import fs from "node:fs";
let failed = false;
function load(file) {
  let t = fs.readFileSync(file, "utf8");
  const crlf = t.includes("\r\n");
  if (crlf) t = t.replace(/\r\n/g, "\n");
  return { t, crlf };
}
function save(file, t, crlf) {
  if (crlf) t = t.replace(/\n/g, "\r\n");
  fs.writeFileSync(file, t);
  console.log("ok patched " + file);
}
function patch(file, marker, steps) {
  if (!fs.existsSync(file)) { console.log("x " + file + " not found"); failed = true; return; }
  let { t, crlf } = load(file);
  if (t.includes(marker)) { console.log("- already patched " + file); return; }
  for (const [a, b] of steps) {
    if (!t.includes(a)) { console.log("x " + file + ": could not find: " + a.slice(0, 70)); failed = true; return; }
    t = t.replace(a, () => b);
  }
  save(file, t, crlf);
}

const keys = {
  en: `    login: "Login", signUp: "Sign Up", yourName: "Your name", yourEmail: "Your email", password: "Password",
    wait: "Please wait...", createAccount: "Create account",
    terms: "By continuing, I agree to the terms of use & privacy policy.",
    noAccount: "Create a new account?", clickHere: "Click here", haveAccount: "Already have an account?", loginHere: "Login here",
    loginOk: "Login successful!", registerOk: "Registration successful! You are now logged in.",
    heroTitle: "Order your favourite coffee and food here",
    heroText: "Fresh coffee, tea, breakfast and more from Woliso Lewi Cafe, delivered to your door.",
    viewMenu: "View Menu", appText: "Fresh coffee and good food, delivered to your door.",`,
  am: `    login: "ግባ", signUp: "ተመዝገብ", yourName: "ስምዎ", yourEmail: "ኢሜይልዎ", password: "የይለፍ ቃል",
    wait: "እባክዎ ይጠብቁ...", createAccount: "መለያ ይክፈቱ",
    terms: "በመቀጠል በአጠቃቀም ደንቦች እና በግላዊነት መመሪያ ተስማምቻለሁ።",
    noAccount: "አዲስ መለያ ይክፈቱ?", clickHere: "እዚህ ይጫኑ", haveAccount: "መለያ አለዎት?", loginHere: "እዚህ ይግቡ",
    loginOk: "በተሳካ ሁኔታ ገብተዋል!", registerOk: "ምዝገባው ተሳክቷል! አሁን ገብተዋል።",
    heroTitle: "የሚወዱትን ቡና እና ምግብ እዚህ ያዝዙ",
    heroText: "ትኩስ ቡና፣ ሻይ፣ ቁርስ እና ሌሎችም ከወሊሶ ሌዊ ካፌ እስከ በርዎ።",
    viewMenu: "ምናሌ ይመልከቱ", appText: "ትኩስ ቡና እና ጥሩ ምግብ እስከ በርዎ።",`,
  om: `    login: "Seeni", signUp: "Galmaa'i", yourName: "Maqaa kee", yourEmail: "Imeelii kee", password: "Jecha icciitii",
    wait: "Maaloo eegi...", createAccount: "Akkaawuntii banuu",
    terms: "Itti fufuudhaan seerota itti fayyadamaa fi imaammata dhuunfaa waliin walii gala.",
    noAccount: "Akkaawuntii haaraa banuu?", clickHere: "As cuqaasi", haveAccount: "Akkaawuntii qabduu?", loginHere: "Asitti seeni",
    loginOk: "Milkaa'inaan seentaniirtu!", registerOk: "Galmeen milkaa'eera! Amma seentaniirtu.",
    heroTitle: "Buna fi nyaata kee isa jaallatamu asitti ajaji",
    heroText: "Buna haaraa, shaayii, ciree ganamaa fi kan biroo Woliso Lewi Cafe irraa hanga balbala keessaniitti.",
    viewMenu: "Tarree Nyaataa Ilaali", appText: "Buna haaraa fi nyaata gaarii hanga balbala keessaniitti.",`,
};
patch("frontend/src/i18n/translations.js", "loginOk", [
  ["  en: {\n", "  en: {\n" + keys.en + "\n"],
  ["  am: {\n", "  am: {\n" + keys.am + "\n"],
  ["  om: {\n", "  om: {\n" + keys.om + "\n"],
]);

const IMP = "import { useLang } from '../../i18n/LanguageContext'";

patch("frontend/src/components/LoginPopup/LoginPopup.jsx", "useLang", [
  ["import { ADMIN_URL } from '../../config'", "import { ADMIN_URL } from '../../config'\n" + IMP],
  ["const { login, register } = useAuth()", "const { login, register } = useAuth()\n  const { t } = useLang()"],
  ['"Login successful!"', "t('loginOk')"],
  ['"Registration successful! You are now logged in."', "t('registerOk')"],
  ["<h2>{currState}</h2>", '<h2>{currState === "Login" ? t(\'login\') : t(\'signUp\')}</h2>'],
  ["placeholder='Your name'", "placeholder={t('yourName')}"],
  ["placeholder='Your email'", "placeholder={t('yourEmail')}"],
  ["placeholder='Password'", "placeholder={t('password')}"],
  ['{loading ? "Please wait..." : (currState === "Sign Up" ? "Create account" : "Login")}',
   "{loading ? t('wait') : (currState === \"Sign Up\" ? t('createAccount') : t('login'))}"],
  ["By continuing, I agree to the terms of use & privacy policy.", "{t('terms')}"],
  ['Create a new account?{" "}', "{t('noAccount')}{\" \"}"],
  [">Click here</span>", ">{t('clickHere')}</span>"],
  ['Already have an account?{" "}', "{t('haveAccount')}{\" \"}"],
  [">Login here</span>", ">{t('loginHere')}</span>"],
]);

patch("frontend/src/components/Header/Header.jsx", "useLang", [
  ["import './Header.css';", "import './Header.css';\n" + IMP + ";"],
  ["const Header = () => {", "const Header = () => {\n  const { t } = useLang();"],
  ["<h2>Order your favourite food here</h2>", "<h2>{t('heroTitle')}</h2>"],
  ["<p>Choose from a diverse menu featuring a delectable array of dishes crafted with the finest ingredients and culinary expertise.</p>", "<p>{t('heroText')}</p>"],
  ["<button>View Menu</button>", "<button>{t('viewMenu')}</button>"],
]);

patch("frontend/src/components/AppDowload/AppDownload.jsx", "useLang", [
  ["import './AppDownload.css'", "import './AppDownload.css'\n" + IMP],
  ["const AppDownload = () => {", "const AppDownload = () => {\n    const { t } = useLang()"],
  ["<p>For Better Experience Download <br />Tomato App</p>", "<p>{t('appText')}</p>"],
]);

console.log(failed ? "\nSome files were NOT patched. Send me the x lines." : "\nAll done.");
