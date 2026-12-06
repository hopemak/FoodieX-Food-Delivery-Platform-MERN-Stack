// Edit this file with the cafe's real details. The contact section and footer both read from here.
export const CAFE = {
  name: "Woliso Lewi Cafe",
  phone: "+251-9XX-XXX-XXX",
  email: "cafelewi@gmail.com",
  address: "Woliso, Oromia, Ethiopia",
  mapsLink: "https://www.google.com/maps/search/?api=1&query=Woliso+Ethiopia",
  hours: [
    ["Monday - Saturday", "7:00 AM - 9:00 PM"],
    ["Sunday", "8:00 AM - 8:00 PM"],
  ],
};

// Menu categories. menu_name must match the category you pick in the admin Add page.
export const CATEGORIES = [
  { menu_name: "Coffee", icon: "☕" },
  { menu_name: "Tea", icon: "🍵" },
  { menu_name: "Breakfast", icon: "🍳" },
  { menu_name: "Juice", icon: "🥤" },
  { menu_name: "Pastry", icon: "🥐" },
  { menu_name: "Fast Food", icon: "🍔" },
];

export const MAP_QUERY = "Woliso, Oromia, Ethiopia";
export const OPEN_HOURS = [
  { days: [1, 2, 3, 4, 5, 6], open: "07:00", close: "21:00" },
  { days: [0], open: "08:00", close: "20:00" },
];
export const DELIVERY_INFO = { time: "30 - 60 minutes", payment: "Cash on delivery" };
export const SOCIAL = { whatsapp: "", telegram: "", facebook: "", instagram: "", tiktok: "https://www.tiktok.com/@lewicafe6176" };
// tiktok = link to your TikTok page, e.g. "https://www.tiktok.com/@yourcafe"
// TIKTOK_VIDEO = full link of ONE video to play on the Contact page, e.g. "https://www.tiktok.com/@yourcafe/video/7123456789012345678" (leave "" to hide)
export const TIKTOK_VIDEO = "https://www.tiktok.com/@lewicafe6176/video/7715140952121281793";
// Cafe photos: put the files in frontend/public/gallery/ and list them here, e.g. ["/gallery/1.jpg", "/gallery/2.jpg"]
export const GALLERY = [];
