import nodemailer from "nodemailer";

export interface OrderEmailPayload {
  orderNumber: string;
  trackingNumber?: string | null;
  customerName: string;
  phone: string;
  email?: string | null;
  city: string;
  zone?: string | null;
  address: string;
  items: { name: string; quantity: number; price: number }[];
  freeGifts?: { name: string; quantity: number }[];
  subtotal: number;
  shippingCost: number;
  total: number;
}

function getTransporter() {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) return null;

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.hostinger.com",
    port: Number(process.env.SMTP_PORT || 465),
    secure: true,
    auth: { user, pass },
  });
}

export async function sendOrderEmails(order: OrderEmailPayload) {
  const transporter = getTransporter();
  if (!transporter) return;

  const fromAddress = process.env.SMTP_USER!;
  const notifyTo = process.env.ORDER_NOTIFY_EMAIL || "info@nadora-eg.com";

  const itemsRows = order.items
    .map(
      (i) =>
        `<tr><td style="padding:6px 10px;border-bottom:1px solid #eee">${i.name}</td><td style="padding:6px 10px;border-bottom:1px solid #eee;text-align:center">${i.quantity}</td><td style="padding:6px 10px;border-bottom:1px solid #eee;text-align:left">${i.price * i.quantity} ج.م</td></tr>`
    )
    .join("");

  const giftsRows = (order.freeGifts || [])
    .map(
      (g) =>
        `<tr><td style="padding:6px 10px;border-bottom:1px solid #eee;color:#1FA44B">🎁 ${g.name}</td><td style="padding:6px 10px;border-bottom:1px solid #eee;text-align:center">${g.quantity}</td><td style="padding:6px 10px;border-bottom:1px solid #eee;color:#1FA44B">مجاني</td></tr>`
    )
    .join("");

  const html = `
  <div dir="rtl" style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e5eaf2;border-radius:12px;overflow:hidden">
    <div style="background:#050E26;color:#fff;padding:18px 24px">
      <h2 style="margin:0;font-size:18px">طلب جديد من متجر نادورا — #${order.orderNumber}</h2>
      ${order.trackingNumber ? `<p style="margin:6px 0 0;color:#F5C438;font-size:13px">رقم تتبع بوسطة: ${order.trackingNumber}</p>` : ""}
    </div>
    <div style="padding:20px 24px;color:#050E26;font-size:14px;line-height:1.7">
      <p><strong>العميل:</strong> ${order.customerName}</p>
      <p><strong>الموبايل:</strong> ${order.phone}</p>
      ${order.email ? `<p><strong>الإيميل:</strong> ${order.email}</p>` : ""}
      <p><strong>العنوان:</strong> ${order.city}${order.zone ? ` - ${order.zone}` : ""}، ${order.address}</p>
      <table style="width:100%;border-collapse:collapse;margin-top:14px">
        <thead>
          <tr style="background:#f8fafd;text-align:right">
            <th style="padding:8px 10px">المنتج</th>
            <th style="padding:8px 10px;text-align:center">الكمية</th>
            <th style="padding:8px 10px;text-align:left">السعر</th>
          </tr>
        </thead>
        <tbody>${itemsRows}${giftsRows}</tbody>
      </table>
      <div style="margin-top:16px;padding-top:12px;border-top:1px solid #e5eaf2">
        <p style="margin:4px 0">المجموع الفرعي: <strong>${order.subtotal} ج.م</strong></p>
        <p style="margin:4px 0">الشحن (بوسطة): <strong>${order.shippingCost === 0 ? "مجاني" : `${order.shippingCost} ج.م`}</strong></p>
        <p style="margin:6px 0;font-size:16px">الإجمالي: <strong>${order.total} ج.م</strong></p>
      </div>
    </div>
  </div>`;

  await transporter.sendMail({
    from: `"NadoRa Store" <${fromAddress}>`,
    to: notifyTo,
    subject: `طلب جديد #${order.orderNumber} — ${order.customerName} (${order.total} ج.م)`,
    html,
  });

  if (order.email) {
    await transporter.sendMail({
      from: `"NadoRa Store" <${fromAddress}>`,
      to: order.email,
      subject: `تأكيد طلبك من نادورا #${order.orderNumber}`,
      html,
    });
  }
}
