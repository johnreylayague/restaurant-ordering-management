export interface CreatePaymentIntentInput {
  orderId: string;
  amount: number;
  currency: "PHP";
  idempotencyKey: string;
}

export interface PaymentIntentResult {
  provider: string;
  providerReference: string;
  status: "PENDING" | "PAID" | "FAILED";
  rawPayload: Record<string, unknown>;
}

export interface VerifyPaymentResult {
  verified: boolean;
  status: "PAID" | "FAILED" | "PENDING";
  providerReference: string;
  rawPayload: Record<string, unknown>;
}

/**
 * Maintainable Payment Provider Abstraction.
 * Replace or add real adapters (e.g., PayMongo, Stripe) without changing order logic.
 */
export interface PaymentProvider {
  readonly name: string;
  createPaymentIntent(
    input: CreatePaymentIntentInput,
  ): Promise<PaymentIntentResult>;
  verifyPayment(providerReference: string): Promise<VerifyPaymentResult>;
}
