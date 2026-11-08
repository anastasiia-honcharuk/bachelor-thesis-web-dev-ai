export type PaymentStatus = "unpaid" | "paid";

export const paymentStatusLabels: Record<PaymentStatus, string> = {
  unpaid: "Nezaplaceno",
  paid: "Zaplaceno",
};
