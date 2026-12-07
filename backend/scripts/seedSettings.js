import "dotenv/config";
import mongoose from "mongoose";
import Settings from "../models/settings.js";

await mongoose.connect(process.env.MONGODB_URI);

const existing = await Settings.findOne();
if (existing) {
  console.log("Settings already exist — skipping seed.");
} else {
  await Settings.create({
    cafeName: "Woliso Lewi Cafe",
    phone: "+251-9XX-XXX-XXX",
    email: "cafelewi@gmail.com",
    address: "Woliso, Oromia, Ethiopia",
    tiktok: "https://www.tiktok.com/@lewicafe6176",
    mapQuery: "Woliso, Oromia, Ethiopia",
    openHours: [
      { days: [1, 2, 3, 4, 5, 6], open: "07:00", close: "21:00" },
      { days: [0], open: "08:00", close: "20:00" },
    ],
    deliveryZones: [
      { id: "z1", label: "Within 3 km", fee: 50 },
      { id: "z2", label: "3 - 6 km", fee: 80 },
      { id: "z3", label: "6 - 9 km", fee: 120 },
    ],
    deliveryTime: "30 - 60 minutes",
    paymentMethod: "Cash on delivery",
    maxItemsPerOrder: 8,
  });
  console.log("Settings seeded.");
}

await mongoose.disconnect();
