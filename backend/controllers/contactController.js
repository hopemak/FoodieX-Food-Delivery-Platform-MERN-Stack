import ContactMessage from "../models/contactMessage.js";

const hits = new Map(); // simple spam guard: 5 messages per hour per visitor

export const createMessage = async (req, res) => {
  try {
    const { name, phone, email, message, website } = req.body;
    if (website) return res.json({ success: true }); // hidden field: bots fill it, people don't

    const now = Date.now();
    const recent = (hits.get(req.ip) || []).filter((t) => now - t < 60 * 60 * 1000);
    if (recent.length >= 5) {
      return res.status(429).json({ message: "Too many messages. Please try again later." });
    }

    const nm = String(name || "").trim();
    const msg = String(message || "").trim();
    if (nm.length < 2 || msg.length < 5) {
      return res.status(400).json({ message: "Please enter your name and a message." });
    }

    recent.push(now);
    hits.set(req.ip, recent);

    await ContactMessage.create({
      name: nm.slice(0, 80),
      phone: String(phone || "").replace(/[^0-9+]/g, "").slice(0, 15),
      email: String(email || "").trim().slice(0, 120),
      message: msg.slice(0, 1000),
    });
    res.status(201).json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
};

export const getMessages = async (req, res) => {
  try {
    res.json(await ContactMessage.find({}).sort({ createdAt: -1 }).limit(300));
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
};

export const toggleRead = async (req, res) => {
  try {
    const m = await ContactMessage.findById(req.params.id);
    if (!m) return res.status(404).json({ message: "Not found" });
    m.read = !m.read;
    await m.save();
    res.json(m);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteMessage = async (req, res) => {
  try {
    await ContactMessage.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
};
