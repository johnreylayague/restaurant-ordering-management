export type DeliveryEmailStatus =
  | "CONFIRMED"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "FAILED"
  | "CANCELLED";

export interface EmailTemplateResult {
  subject: string;
  html: string;
  text: string;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function sanitizeHttpUrl(value: string): string {
  try {
    const parsed = new URL(value);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    return "#";
  }
  return "#";
}

function renderBaseLayout(params: {
  title: string;
  previewText: string;
  bodyHtml: string;
}): string {
  const safeTitle = escapeHtml(params.title);
  const safePreview = escapeHtml(params.previewText);

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeTitle}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#FAF6F2;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#231F20;">
    <span style="display:none;max-height:0;overflow:hidden;opacity:0;">${safePreview}</span>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF6F2;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#FFFFFF;border:1px solid #E7DFD7;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="background-color:#C84B31;padding:20px 28px;">
                <p style="margin:0;font-size:18px;font-weight:700;letter-spacing:0.2px;color:#FFFFFF;">Kusina Central</p>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;">
                ${params.bodyHtml}
              </td>
            </tr>
            <tr>
              <td style="padding:18px 28px;border-top:1px solid #EFE8E1;background-color:#FCF9F6;">
                <p style="margin:0;font-size:12px;line-height:1.6;color:#6E6560;">
                  This is an automated message from Kusina Central. If you did not expect this email, you can safely ignore it.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function buildAccountActivationEmail(params: {
  name?: string | null;
  url: string;
}): EmailTemplateResult {
  const greetingName = params.name?.trim() || "there";
  const safeName = escapeHtml(greetingName);
  const safeUrl = escapeHtml(sanitizeHttpUrl(params.url));

  const subject = "Activate your Kusina Central account";
  const bodyHtml = `
    <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;color:#231F20;">Activate your account</h1>
    <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#3D3633;">
      Hi ${safeName}, thanks for signing up for Kusina Central. Please activate your account before signing in.
    </p>
    <p style="margin:24px 0;">
      <a href="${safeUrl}" style="display:inline-block;background-color:#C84B31;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:15px;padding:12px 24px;border-radius:10px;">
        Activate Account
      </a>
    </p>
    <p style="margin:0 0 8px;font-size:13px;line-height:1.6;color:#6E6560;">
      If the button does not work, copy and paste this link into your browser:
    </p>
    <p style="margin:0;font-size:13px;line-height:1.6;word-break:break-all;color:#C84B31;">
      ${safeUrl}
    </p>
  `;

  const html = renderBaseLayout({
    title: subject,
    previewText: "Verify your email address to activate your Kusina Central account.",
    bodyHtml,
  });

  const text = [
    `Hi ${greetingName},`,
    "",
    "Thanks for signing up for Kusina Central. Please activate your account before signing in by opening the link below:",
    params.url,
    "",
    "If you did not create this account, you can safely ignore this email.",
  ].join("\n");

  return { subject, html, text };
}

export function buildPasswordResetEmail(params: {
  name?: string | null;
  url: string;
}): EmailTemplateResult {
  const greetingName = params.name?.trim() || "there";
  const safeName = escapeHtml(greetingName);
  const safeUrl = escapeHtml(sanitizeHttpUrl(params.url));

  const subject = "Reset your Kusina Central password";
  const bodyHtml = `
    <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;color:#231F20;">Reset your password</h1>
    <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#3D3633;">
      Hi ${safeName}, we received a request to reset your Kusina Central password. Click the button below to choose a new password.
    </p>
    <p style="margin:24px 0;">
      <a href="${safeUrl}" style="display:inline-block;background-color:#C84B31;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:15px;padding:12px 24px;border-radius:10px;">
        Reset Password
      </a>
    </p>
    <p style="margin:0 0 8px;font-size:13px;line-height:1.6;color:#6E6560;">
      If the button does not work, copy and paste this link into your browser:
    </p>
    <p style="margin:0;font-size:13px;line-height:1.6;word-break:break-all;color:#C84B31;">
      ${safeUrl}
    </p>
  `;

  const html = renderBaseLayout({
    title: subject,
    previewText: "Use this link to reset your Kusina Central password.",
    bodyHtml,
  });

  const text = [
    `Hi ${greetingName},`,
    "",
    "We received a request to reset your Kusina Central password. Open the link below to set a new password:",
    params.url,
    "",
    "If you did not request a password reset, you can safely ignore this email.",
  ].join("\n");

  return { subject, html, text };
}

const DELIVERY_STATUS_COPY: Record<
  DeliveryEmailStatus,
  { subjectPrefix: string; heading: string; summary: string }
> = {
  CONFIRMED: {
    subjectPrefix: "Delivery confirmed",
    heading: "Your delivery order is confirmed",
    summary: "We have received your delivery order and our kitchen is preparing it.",
  },
  OUT_FOR_DELIVERY: {
    subjectPrefix: "Out for delivery",
    heading: "Your order is on the way",
    summary: "Your rider has picked up your order and is heading to your delivery address.",
  },
  DELIVERED: {
    subjectPrefix: "Order delivered",
    heading: "Your order has been delivered",
    summary: "Your delivery is complete. Enjoy your meal from Kusina Central!",
  },
  FAILED: {
    subjectPrefix: "Delivery update",
    heading: "We could not complete your delivery",
    summary: "Our rider was unable to complete your delivery. Please contact us so we can help.",
  },
  CANCELLED: {
    subjectPrefix: "Delivery cancelled",
    heading: "Your delivery order was cancelled",
    summary: "Your delivery order has been cancelled. Reach out if you have any questions.",
  },
};

export function buildDeliveryStatusEmail(params: {
  customerName?: string | null;
  orderNumber: string;
  status: DeliveryEmailStatus;
  trackingUrl?: string;
  estimatedTime?: string;
  deliveryAddress?: string;
  notes?: string;
}): EmailTemplateResult {
  const copy = DELIVERY_STATUS_COPY[params.status];
  const greetingName = params.customerName?.trim() || "Valued Customer";
  const safeName = escapeHtml(greetingName);
  const safeOrderNumber = escapeHtml(params.orderNumber);
  const subject = `${copy.subjectPrefix} — Order #${params.orderNumber}`;

  const detailRows: string[] = [
    `<tr><td style="padding:6px 0;font-size:14px;color:#6E6560;">Order Number</td><td style="padding:6px 0;font-size:14px;font-weight:600;color:#231F20;text-align:right;">#${safeOrderNumber}</td></tr>`,
  ];
  const textDetails: string[] = [`Order Number: #${params.orderNumber}`];

  if (params.estimatedTime) {
    detailRows.push(
      `<tr><td style="padding:6px 0;font-size:14px;color:#6E6560;">Estimated Time</td><td style="padding:6px 0;font-size:14px;font-weight:600;color:#231F20;text-align:right;">${escapeHtml(params.estimatedTime)}</td></tr>`,
    );
    textDetails.push(`Estimated Time: ${params.estimatedTime}`);
  }

  if (params.deliveryAddress) {
    detailRows.push(
      `<tr><td style="padding:6px 0;font-size:14px;color:#6E6560;vertical-align:top;">Delivery Address</td><td style="padding:6px 0;font-size:14px;color:#231F20;text-align:right;">${escapeHtml(params.deliveryAddress)}</td></tr>`,
    );
    textDetails.push(`Delivery Address: ${params.deliveryAddress}`);
  }

  if (params.notes) {
    detailRows.push(
      `<tr><td style="padding:6px 0;font-size:14px;color:#6E6560;vertical-align:top;">Notes</td><td style="padding:6px 0;font-size:14px;color:#231F20;text-align:right;">${escapeHtml(params.notes)}</td></tr>`,
    );
    textDetails.push(`Notes: ${params.notes}`);
  }

  const safeTrackingUrl = params.trackingUrl
    ? sanitizeHttpUrl(params.trackingUrl)
    : null;
  const trackingCtaHtml =
    safeTrackingUrl && safeTrackingUrl !== "#"
      ? `<p style="margin:24px 0 0;">
        <a href="${escapeHtml(safeTrackingUrl)}" style="display:inline-block;background-color:#C84B31;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:15px;padding:12px 24px;border-radius:10px;">
          Track Your Order
        </a>
      </p>`
      : "";

  const bodyHtml = `
    <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;color:#231F20;">${escapeHtml(copy.heading)}</h1>
    <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#3D3633;">
      Hi ${safeName}, ${escapeHtml(copy.summary)}
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:20px 0;padding:14px 16px;background-color:#FAF6F2;border-radius:10px;border:1px solid #EFE8E1;">
      ${detailRows.join("")}
    </table>
    ${trackingCtaHtml}
  `;

  const html = renderBaseLayout({
    title: subject,
    previewText: copy.summary,
    bodyHtml,
  });

  const text = [
    `Hi ${greetingName},`,
    "",
    copy.summary,
    "",
    ...textDetails,
    ...(params.trackingUrl ? ["", `Track your order: ${params.trackingUrl}`] : []),
  ].join("\n");

  return { subject, html, text };
}

export function buildOrderConfirmationEmail(params: {
  customerName?: string | null;
  orderNumber: string;
  fulfillmentType: "DELIVERY" | "PICKUP" | "DINE_IN";
  totalAmount: number;
  trackingUrl?: string;
  deliveryAddress?: string;
  notes?: string;
}): EmailTemplateResult {
  const greetingName = params.customerName?.trim() || "Valued Customer";
  const safeName = escapeHtml(greetingName);
  const safeOrderNumber = escapeHtml(params.orderNumber);
  const fulfillmentLabel =
    params.fulfillmentType === "DELIVERY"
      ? "Delivery"
      : params.fulfillmentType === "PICKUP"
        ? "Pickup"
        : "Dine-in";
  const formattedTotal = `₱${params.totalAmount.toFixed(2)}`;
  const subject = `Order confirmed — #${params.orderNumber}`;

  const detailRows: string[] = [
    `<tr><td style="padding:6px 0;font-size:14px;color:#6E6560;">Order Number</td><td style="padding:6px 0;font-size:14px;font-weight:600;color:#231F20;text-align:right;">#${safeOrderNumber}</td></tr>`,
    `<tr><td style="padding:6px 0;font-size:14px;color:#6E6560;">Fulfillment</td><td style="padding:6px 0;font-size:14px;color:#231F20;text-align:right;">${escapeHtml(fulfillmentLabel)}</td></tr>`,
    `<tr><td style="padding:6px 0;font-size:14px;color:#6E6560;">Total</td><td style="padding:6px 0;font-size:14px;font-weight:600;color:#231F20;text-align:right;">${escapeHtml(formattedTotal)}</td></tr>`,
  ];
  const textDetails: string[] = [
    `Order Number: #${params.orderNumber}`,
    `Fulfillment: ${fulfillmentLabel}`,
    `Total: ${formattedTotal}`,
  ];

  if (params.deliveryAddress) {
    detailRows.push(
      `<tr><td style="padding:6px 0;font-size:14px;color:#6E6560;vertical-align:top;">Delivery Address</td><td style="padding:6px 0;font-size:14px;color:#231F20;text-align:right;">${escapeHtml(params.deliveryAddress)}</td></tr>`,
    );
    textDetails.push(`Delivery Address: ${params.deliveryAddress}`);
  }

  if (params.notes) {
    detailRows.push(
      `<tr><td style="padding:6px 0;font-size:14px;color:#6E6560;vertical-align:top;">Notes</td><td style="padding:6px 0;font-size:14px;color:#231F20;text-align:right;">${escapeHtml(params.notes)}</td></tr>`,
    );
    textDetails.push(`Notes: ${params.notes}`);
  }

  const safeTrackingUrl = params.trackingUrl
    ? sanitizeHttpUrl(params.trackingUrl)
    : null;
  const trackingCtaHtml =
    safeTrackingUrl && safeTrackingUrl !== "#"
      ? `<p style="margin:24px 0 0;">
        <a href="${escapeHtml(safeTrackingUrl)}" style="display:inline-block;background-color:#C84B31;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:15px;padding:12px 24px;border-radius:10px;">
          View Order Status
        </a>
      </p>`
      : "";

  const bodyHtml = `
    <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;color:#231F20;">Thank you for your order!</h1>
    <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#3D3633;">
      Hi ${safeName}, we have received your order and will start preparing it soon.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:20px 0;padding:14px 16px;background-color:#FAF6F2;border-radius:10px;border:1px solid #EFE8E1;">
      ${detailRows.join("")}
    </table>
    ${trackingCtaHtml}
  `;

  const html = renderBaseLayout({
    title: subject,
    previewText: `We received your order #${params.orderNumber} (${formattedTotal}).`,
    bodyHtml,
  });

  const text = [
    `Hi ${greetingName},`,
    "",
    "Thank you for your order! We have received it and will start preparing it soon.",
    "",
    ...textDetails,
    ...(params.trackingUrl ? ["", `View order status: ${params.trackingUrl}`] : []),
  ].join("\n");

  return { subject, html, text };
}
