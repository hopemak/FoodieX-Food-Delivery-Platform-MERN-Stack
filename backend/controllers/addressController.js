import Address from "../models/address.js";

const mine = (userId) => Address.find({ user: userId }).sort({ isDefault: -1, createdAt: -1 });

export const getAddresses = async (req, res) => {
  try {
    res.json(await mine(req.user._id));
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
};

export const addAddress = async (req, res) => {
  try {
    const { label, street, city, postalCode, country, phone, isDefault } = req.body;
    if (!street || !city) {
      return res.status(400).json({ message: "Street and city are required." });
    }

    // If this is set as default, clear default from others
    if (isDefault) {
      await Address.updateMany({ user: req.user._id }, { isDefault: false });
    }

    // If it's the first address, make it default automatically
    const count = await Address.countDocuments({ user: req.user._id });
    const addr = await Address.create({
      user: req.user._id,
      label: String(label || "Home").slice(0, 30),
      street: String(street).slice(0, 120),
      city: String(city).slice(0, 60),
      postalCode: String(postalCode || "").slice(0, 20),
      country: String(country || "Ethiopia").slice(0, 60),
      phone: String(phone || "").replace(/[^0-9+]/g, "").slice(0, 15),
      isDefault: Boolean(isDefault) || count === 0,
    });
    res.status(201).json(addr);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateAddress = async (req, res) => {
  try {
    const addr = await Address.findById(req.params.id);
    if (!addr) return res.status(404).json({ message: "Not found" });
    if (String(addr.user) !== String(req.user._id)) {
      return res.status(401).json({ message: "Not authorized" });
    }
    const { label, street, city, postalCode, country, phone, isDefault } = req.body;
    if (label !== undefined) addr.label = String(label).slice(0, 30);
    if (street !== undefined) addr.street = String(street).slice(0, 120);
    if (city !== undefined) addr.city = String(city).slice(0, 60);
    if (postalCode !== undefined) addr.postalCode = String(postalCode).slice(0, 20);
    if (country !== undefined) addr.country = String(country).slice(0, 60);
    if (phone !== undefined) addr.phone = String(phone).replace(/[^0-9+]/g, "").slice(0, 15);
    if (isDefault) {
      await Address.updateMany({ user: req.user._id }, { isDefault: false });
      addr.isDefault = true;
    }
    await addr.save();
    res.json(addr);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteAddress = async (req, res) => {
  try {
    const addr = await Address.findById(req.params.id);
    if (!addr) return res.status(404).json({ message: "Not found" });
    if (String(addr.user) !== String(req.user._id)) {
      return res.status(401).json({ message: "Not authorized" });
    }
    await addr.deleteOne();
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
};
