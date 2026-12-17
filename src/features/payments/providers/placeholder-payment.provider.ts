import "server-only";
import { randomBytes } from "crypto";
import type {
  CreatePaymentIntentInput,
  PaymentIntentResult,
  PaymentProvider,
  VerifyPaymentResult,
} from "@/features/payments/providers/payment-provider.interface";

/**
 * Placeholder / Sandbox Online Payment Adapter.
 * Simulates server-side intent creation and server-side verification until
 * a live Philippine payment gateway is selected.
 */
export class PlaceholderOnlinePaymentProvider implements PaymentProvider {
  readonly name = "ONLINE_PLACEHOLDER";

  async createPaymentIntent(
    input: CreatePaymentIntentInput,
  ): Promise<PaymentIntentResult> {
    const providerReference = `PLH-${randomBytes(6).toString("hex").toUpperCase()}`;
    return {
      provider: this.name,
      providerReference,
      status: "PENDING",
      rawPayload: {
        sandbox: true,
        orderId: input.orderId,
        amount: input.amount,
        currency: input.currency,
        idempotencyKey: input.idempotencyKey,
      },
    };
  }

  async verifyPayment(providerReference: string): Promise<VerifyPaymentResult> {
    const isValidFormat = providerReference.startsWith("PLH-");
    return {
      verified: isValidFormat,
      status: isValidFormat ? "PAID" : "FAILED",
      providerReference,
      rawPayload: {
        sandbox: true,
        verifiedAt: new Date().toISOString(),
        providerReference,
      },
    };
  }
}

export const onlinePaymentProvider: PaymentProvider =
  new PlaceholderOnlinePaymentProvider();
