import { Campaign, Donation } from "../models/index.js";
const code = () =>
  `HBD-${new Date().toISOString().slice(0, 10).replaceAll("-", "")}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
export async function completeDemoPayment(id: string) {
  const transactionId = code();
  const saved = await Donation.findOneAndUpdate(
    { _id: id, paymentState: { $ne: "successful" } },
    {
      $set: {
        paymentState: "successful",
        paymentMode: "demo",
        transactionId,
        receiptNumber: `RCT-${transactionId}`,
        completedAt: new Date(),
      },
    },
    { returnDocument: "after", runValidators: true },
  );
  if (!saved) {
    const existing = await Donation.findById(id);
    if (!existing)
      throw Object.assign(new Error("Donation not found"), { status: 404 });
    return existing;
  }
  await Campaign.findByIdAndUpdate(saved.campaign, {
    $inc: { amountRaised: saved.amount, donorCount: 1 },
  });
  return saved;
}
