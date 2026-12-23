import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import pino from "pino";
import { z } from "zod";
import { serverEnv } from "@/lib/env";
import {
  buildDeliveryStatusEmail,
  buildOrderConfirmationEmail,
  type DeliveryEmailStatus,
} from "@/lib/email-templates";

const logger = pino({ name: "email-service" });

const sendEmailSchema = z.object({
  to: z.string().email("Recipient email must be a valid email address"),
  subject: z.string().trim().min(1, "Email subject is required").max(200),
  html: z.string().min(1, "Email HTML body is required"),
  text: z.string().min(1, "Email text body is required"),
});

export type SendEmailInput = z.infer<typeof sendEmailSchema>;

let cachedTransporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (cachedTransporter) {
    return cachedTransporter;
  }

  const user = serverEnv.EMAIL_USER;
  const pass = serverEnv.EMAIL_APP_PASSWORD;

  if (!user || !pass) {
    throw new Error(
      "Email service is not configured. Set EMAIL_USER and EMAIL_APP_PASSWORD in your environment.",
    );
  }

  cachedTransporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user,
      pass,
    },
  });

  return cachedTransporter;
}

export function resetEmailTransporterForTests(): void {
  cachedTransporter = null;
}

export async function sendEmail(input: SendEmailInput): Promise<{ messageId: string }> {
  const parsed = sendEmailSchema.parse(input);
  const from =
    serverEnv.EMAIL_FROM ??
    (serverEnv.EMAIL_USER ? `Kusina Central <${serverEnv.EMAIL_USER}>` : undefined);

  if (!from) {
    throw new Error("EMAIL_FROM or EMAIL_USER must be configured to send emails.");
  }

  const transporter = getTransporter();

  try {
    const info = await transporter.sendMail({
      from,
      to: parsed.to,
      subject: parsed.subject,
      html: parsed.html,
      text: parsed.text,
    });

    logger.info({ subject: parsed.subject, messageId: info.messageId }, "Email sent");
    return { messageId: info.messageId };
  } catch (error) {
    logger.error(
      {
        subject: parsed.subject,
        err: error instanceof Error ? error.message : "Unknown email error",
      },
      "Failed to send email",
    );
    throw error;
  }
}

export async function sendDeliveryStatusEmail(params: {
  to: string;
  customerName?: string | null;
  orderNumber: string;
  status: DeliveryEmailStatus;
  trackingUrl?: string;
  estimatedTime?: string;
  deliveryAddress?: string;
  notes?: string;
}): Promise<{ ok: true; messageId: string } | { ok: false }> {
  try {
    const template = buildDeliveryStatusEmail({
      customerName: params.customerName,
      orderNumber: params.orderNumber,
      status: params.status,
      trackingUrl: params.trackingUrl,
      estimatedTime: params.estimatedTime,
      deliveryAddress: params.deliveryAddress,
      notes: params.notes,
    });

    const result = await sendEmail({
      to: params.to,
      subject: template.subject,
      html: template.html,
      text: template.text,
    });

    return { ok: true, messageId: result.messageId };
  } catch {
    return { ok: false };
  }
}

export async function sendOrderConfirmationEmail(params: {
  to: string;
  customerName?: string | null;
  orderNumber: string;
  fulfillmentType: "DELIVERY" | "PICKUP" | "DINE_IN";
  totalAmount: number;
  trackingUrl?: string;
  deliveryAddress?: string;
  notes?: string;
}): Promise<{ ok: true; messageId: string } | { ok: false }> {
  try {
    const template = buildOrderConfirmationEmail({
      customerName: params.customerName,
      orderNumber: params.orderNumber,
      fulfillmentType: params.fulfillmentType,
      totalAmount: params.totalAmount,
      trackingUrl: params.trackingUrl,
      deliveryAddress: params.deliveryAddress,
      notes: params.notes,
    });

    const result = await sendEmail({
      to: params.to,
      subject: template.subject,
      html: template.html,
      text: template.text,
    });

    return { ok: true, messageId: result.messageId };
  } catch {
    return { ok: false };
  }
}
