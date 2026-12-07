import Promo from "../models/promo.js";
import Order from "../models/order.js";

// Admin: list all promos with usage counts
export const getPromos = async (req, res) => {
  try {
    const promos = await Promo.find({}).sort({ createdAt: -1 });
    // attach usage count from orders
    const result = await Promise.all(promos.map(async (p) => {
      const uses = await Order.countDocuments({
        promoCode: p.code,
        status: { $ne: "cancelled" }
      });
      return { ...p.toObject(), uses };
    }));
    res.json(result);
  } catch (e) { res.status(500).json({ message: "Server error" }); }
};

// Admin: create
export const createPromo = async (req, res) => {
  try {
    const { code, percent, fixed, minOrder, maxUses, oncePerUser, expires } = req.body;
    if (!code) return res.status(400).json({ message: "Code is required" });
    if (!percent && !fixed) return res.status(400).json({ message: "Set either a percent or a fixed discount" });
    const promo = await Promo.create({
      code,
      percent: Number(percent) || 0,
      fixed: Number(fixed) || 0,
      minOrder: Number(minOrder) || 0,
      maxUses: Number(maxUses) || 0,
      oncePerUser: Boolean(oncePerUser),
      expires: expires || ""
    });
    res.status(201).json(promo);
  } catch (e) {
    if (e.code === 11000) return res.status(400).json({ message: "That code already exists" });
    res.status(500).json({ message: "Server error" });
  }
};

// Admin: toggle active
export const togglePromo = async (req, res) => {
  try {
    const promo = await Promo.findById(req.params.id);
    if (!promo) return res.status(404).json({ message: "Not found" });
    promo.active = !promo.active;
    await promo.save();
    res.json({ active: promo.active });
  } catch (e) { res.status(500).json({ message: "Server error" }); }
};

// Admin: delete
export const deletePromo = async (req, res) => {
  try {
    await Promo.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ message: "Server error" }); }
};

// Public: validate a promo code (called from order controller)
export const validatePromoCode = async (code, userId, subtotal, Order) => {
  const p = await Promo.findOne({ code: code.trim().toUpperCase(), active: true });
  if (!p) return { error: "Invalid or expired promo code." };
  if (p.expires && new Date(p.expires + "T23:59:59") < new Date()) return { error: "This promo code has expired." };
  if (subtotal < p.minOrder) return { error: `This code needs a minimum order of ${p.minOrder} Birr.` };
  const notCancelled = { $ne: "cancelled" };
  if (p.maxUses > 0 && (await Order.countDocuments({ promoCode: p.code, status: notCancelled })) >= p.maxUses) {
    return { error: "This promo code has reached its usage limit." };
  }
  if (p.oncePerUser && (await Order.exists({ user: userId, promoCode: p.code, status: notCancelled }))) {
    return { error: "You have already used this promo code." };
  }
  const discount = p.percent ? Math.round((subtotal * p.percent) / 100) : Math.min(p.fixed, subtotal);
  return { discount, code: p.code };
};
