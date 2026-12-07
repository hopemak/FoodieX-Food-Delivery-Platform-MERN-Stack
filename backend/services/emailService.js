import nodemailer from "nodemailer";

// Create transporter — reads credentials from .env
const getTransporter = () => {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  // If no email configured, return null (notifications silently skipped)
  if (!user || !pass) return null;

  return nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });
};

const STATUS_MESSAGES = {
  confirmed:          { emoji: "✅", subject: "Your order is confirmed!", body: "Great news! We have confirmed your order and will start preparing it shortly." },
  preparing:          { emoji: "👨‍🍳", subject: "Your food is being prepared", body: "Our chefs are preparing your delicious order right now. It won't be long!" },
  "out for delivery": { emoji: "🛵", subject: "Your order is on the way!", body: "Your order has left our kitchen and is on the way to you. Get ready!" },
  delivered:          { emoji: "🎉", subject: "Your order has been delivered!", body: "Your order has been delivered. We hope you enjoy your meal! Don't forget to leave a review." },
  cancelled:          { emoji: "❌", subject: "Your order has been cancelled", body: "We're sorry, but your order has been cancelled. If you have questions, please contact us." },
};

export const sendOrderStatusEmail = async ({ to, customerName, orderId, status, totalAmount, items }) => {
  const transporter = getTransporter();
  if (!transporter) return; // email not configured — skip silently

  const info = STATUS_MESSAGES[status];
  if (!info) return; // no email for pending/unknown statuses

  const itemRows = (items || []).map(it =>
    `<tr>
      <td style="padding:6px 12px;border-bottom:1px solid #f0e4d0">${it.name}</td>
      <td style="padding:6px 12px;text-align:center;border-bottom:1px solid #f0e4d0">×${it.quantity}</td>
      <td style="padding:6px 12px;text-align:right;border-bottom:1px solid #f0e4d0">${it.price * it.quantity} Birr</td>
    </tr>`
  ).join("");

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f3e8d2;font-family:'Segoe UI',Arial,sans-serif">
  <div style="max-width:520px;margin:30px auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(59,36,24,0.15)">
    
    <!-- Header -->
    <div style="background:#3b2418;padding:28px 32px;text-align:center">
      <h1 style="color:#faf3e6;margin:0;font-size:22px">🍽 Woliso Lewi Cafe</h1>
      <p style="color:#c8964b;margin:6px 0 0;font-size:14px">Order Update</p>
    </div>

    <!-- Status banner -->
    <div style="background:#fdf8f2;padding:24px 32px;text-align:center;border-bottom:1px solid #f0e4d0">
      <div style="font-size:48px;line-height:1">${info.emoji}</div>
      <h2 style="color:#3b2418;margin:12px 0 8px;font-size:20px">${info.subject}</h2>
      <p style="color:#6b4f3a;margin:0;font-size:15px">Hi ${customerName},</p>
      <p style="color:#6b4f3a;margin:8px 0 0;font-size:14px">${info.body}</p>
    </div>

    <!-- Order details -->
    <div style="padding:24px 32px">
      <p style="font-size:13px;color:#9a826a;margin:0 0 12px">
        <b style="color:#3b2418">Order #${orderId.slice(-6).toUpperCase()}</b>
      </p>
      <table style="width:100%;border-collapse:collapse;font-size:14px">
        <thead>
          <tr style="background:#fdf8f2">
            <th style="padding:8px 12px;text-align:left;color:#3b2418;border-bottom:2px solid #f0e4d0">Item</th>
            <th style="padding:8px 12px;text-align:center;color:#3b2418;border-bottom:2px solid #f0e4d0">Qty</th>
            <th style="padding:8px 12px;text-align:right;color:#3b2418;border-bottom:2px solid #f0e4d0">Price</th>
          </tr>
        </thead>
        <tbody>${itemRows}</tbody>
      </table>
      <p style="text-align:right;font-weight:700;color:#3b2418;font-size:16px;margin:12px 0 0">
        Total: ${totalAmount} Birr
      </p>
    </div>

    <!-- Footer -->
    <div style="background:#fdf8f2;padding:18px 32px;text-align:center;border-top:1px solid #f0e4d0">
      <p style="color:#9a826a;font-size:13px;margin:0">
        Track your order anytime at <b>FoodieX</b><br>
        Thank you for choosing Woliso Lewi Cafe! ❤️
      </p>
    </div>
  </div>
</body>
</html>`;

  try {
    await transporter.sendMail({
      from: `"Woliso Lewi Cafe" <${process.env.EMAIL_USER}>`,
      to,
      subject: `${info.emoji} ${info.subject} — Order #${orderId.slice(-6).toUpperCase()}`,
      html,
    });
    console.log(`📧 Status email sent to ${to} [${status}]`);
  } catch (err) {
    // Never crash the server over a failed email
    console.error("Email send failed:", err.message);
  }
};

export const sendPasswordResetEmail = async ({ to, name, resetUrl }) => {
  const transporter = getTransporter();
  if (!transporter) {
    // If email not configured, log the link so it can be used in dev
    console.log(`🔑 Password reset link (email not configured): ${resetUrl}`);
    return;
  }

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f3e8d2;font-family:'Segoe UI',Arial,sans-serif">
  <div style="max-width:520px;margin:30px auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(59,36,24,0.15)">
    <div style="background:#3b2418;padding:28px 32px;text-align:center">
      <h1 style="color:#faf3e6;margin:0;font-size:22px">🍽 Woliso Lewi Cafe</h1>
      <p style="color:#c8964b;margin:6px 0 0;font-size:14px">Password Reset</p>
    </div>
    <div style="padding:32px">
      <h2 style="color:#3b2418;margin:0 0 12px">Reset your password</h2>
      <p style="color:#6b4f3a;margin:0 0 24px">Hi ${name}, click the button below to set a new password. This link expires in 1 hour.</p>
      <div style="text-align:center;margin:28px 0">
        <a href="${resetUrl}" style="background:#3b2418;color:#faf3e6;padding:14px 32px;border-radius:10px;text-decoration:none;font-weight:700;font-size:15px">
          Reset Password
        </a>
      </div>
      <p style="color:#9a826a;font-size:13px">If you did not request this, ignore this email — your password will not change.</p>
    </div>
    <div style="background:#fdf8f2;padding:16px 32px;text-align:center;border-top:1px solid #f0e4d0">
      <p style="color:#9a826a;font-size:12px;margin:0">© Woliso Lewi Cafe</p>
    </div>
  </div>
</body>
</html>`;

  try {
    await transporter.sendMail({
      from: `"Woliso Lewi Cafe" <${process.env.EMAIL_USER}>`,
      to,
      subject: "Reset your password — Woliso Lewi Cafe",
      html,
    });
    console.log(`🔑 Password reset email sent to ${to}`);
  } catch (err) {
    console.error("Password reset email failed:", err.message);
    // Log the link as fallback
    console.log(`🔑 Reset link: ${resetUrl}`);
  }
};
