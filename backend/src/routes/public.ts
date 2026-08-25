import { Router } from "express";
import { z } from "zod";
import {
  Campaign,
  Contact,
  Donation,
  ImpactStory,
  Settings,
} from "../models/index.js";
import { validate } from "../middleware/core.js";
import { completeDemoPayment } from "../services/payment.js";
export const publicRouter = Router();
publicRouter.get("/campaigns", async (req, res) => {
  const filter: { status?: "published" } =
    req.query.all === "true" ? {} : { status: "published" };
  res.json(await Campaign.find(filter).sort({ createdAt: -1 }));
});
publicRouter.get("/campaigns/:slug", async (req, res) => {
  const item = await Campaign.findOne({ slug: req.params.slug }).populate(
    "relatedStoryIds",
  );
  if (!item) return res.status(404).json({ message: "Campaign not found" });
  res.json(item);
});
publicRouter.get("/stories", async (_req, res) =>
  res.json(
    await ImpactStory.find({ status: "published" }).sort({ createdAt: -1 }),
  ),
);
publicRouter.get("/settings", async (_req, res) =>
  res.json(
    (await Settings.findOne({ key: "ngo" })) ??
      (await Settings.create({ key: "ngo" })),
  ),
);
const donationInput = z.object({
  idempotencyKey: z.string().min(8).max(100),
  campaign: z.string().min(1),
  frequency: z.enum(["one-time", "monthly"]),
  amount: z.number().min(100).max(1000000),
  donorName: z.string().trim().min(2).max(100),
  email: z.string().email(),
  phone: z.string().regex(/^\+?[0-9 ()-]{7,20}$/),
  message: z.string().max(500).optional(),
  anonymous: z.boolean().default(false),
  consent: z.literal(true),
});
publicRouter.post("/donations", validate(donationInput), async (req, res) => {
  const existing = await Donation.findOne({
    idempotencyKey: req.body.idempotencyKey,
  });
  if (existing) return res.status(200).json(existing);
  const campaign = await Campaign.findOne({
    _id: req.body.campaign,
    status: "published",
  });
  if (!campaign)
    return res
      .status(400)
      .json({ message: "Please select an active campaign" });
  res
    .status(201)
    .json(
      await Donation.create({
        ...req.body,
        paymentMode: "demo",
        paymentState: "processing",
      }),
    );
});
publicRouter.post(
  "/donations/:id/payment",
  validate(z.object({ outcome: z.enum(["success", "failed", "cancelled"]) })),
  async (req, res) => {
    const id = String(req.params.id);
    const donation = await Donation.findById(id);
    if (!donation)
      return res.status(404).json({ message: "Donation not found" });
    if (req.body.outcome === "success")
      return res.json(await completeDemoPayment(id));
    if (donation.paymentState === "successful")
      return res
        .status(409)
        .json({ message: "A completed payment cannot be changed" });
    donation.paymentState = req.body.outcome;
    await donation.save();
    res.json(donation);
  },
);
publicRouter.get("/donations/:transactionId/receipt", async (req, res) => {
  const donation = await Donation.findOne({
    transactionId: req.params.transactionId,
    paymentState: "successful",
  }).populate("campaign", "title");
  if (!donation) return res.status(404).json({ message: "Receipt not found" });
  res.json(donation);
});
publicRouter.post(
  "/contact",
  validate(
    z.object({
      name: z.string().min(2).max(100),
      email: z.string().email(),
      subject: z.string().min(3).max(150),
      message: z.string().min(10).max(2000),
    }),
  ),
  async (req, res) => res.status(201).json(await Contact.create(req.body)),
);
