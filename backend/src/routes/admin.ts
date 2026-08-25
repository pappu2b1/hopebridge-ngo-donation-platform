import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import {
  Admin,
  AuditLog,
  Campaign,
  Contact,
  Donation,
  ImpactStory,
  Settings,
} from "../models/index.js";
import { auth, AuthRequest, validate } from "../middleware/core.js";
import { env } from "../config/env.js";
export const adminRouter = Router();
adminRouter.post(
  "/login",
  validate(
    z.object({ email: z.string().email(), password: z.string().min(8) }),
  ),
  async (req, res) => {
    const admin = await Admin.findOne({ email: req.body.email });
    if (
      !admin ||
      !(await bcrypt.compare(req.body.password, admin.passwordHash))
    )
      return res.status(401).json({ message: "Invalid email or password" });
    const token = jwt.sign(
      { sub: admin.id, role: admin.role },
      env.JWT_SECRET,
      { expiresIn: "8h" },
    );
    res.json({
      token,
      admin: { id: admin.id, name: admin.name, email: admin.email },
    });
  },
);
adminRouter.use(auth);
adminRouter.use((req, res, next) => {
  if (env.DEMO_MODE && env.NODE_ENV !== "test" && !["GET", "HEAD", "OPTIONS"].includes(req.method))
    return res.status(403).json({ message: "Public demo mode is read-only. Run locally with DEMO_MODE=false to save admin changes." });
  next();
});
const log = (req: AuthRequest, action: string, entity: string, id?: string) =>
  AuditLog.create({ admin: req.adminId, action, entity, entityId: id });
adminRouter.get("/dashboard", async (_req, res) => {
  const [campaigns, donations, totalRaised, messages] = await Promise.all([
    Campaign.countDocuments(),
    Donation.countDocuments({ paymentState: "successful" }),
    Donation.aggregate([
      { $match: { paymentState: "successful" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
    Contact.countDocuments({ status: "new" }),
  ]);
  res.json({
    campaigns,
    donations,
    totalRaised: totalRaised[0]?.total ?? 0,
    newMessages: messages,
  });
});
adminRouter.get("/donations", async (req, res) => {
  const q: any = {};
  if (req.query.campaign) q.campaign = req.query.campaign;
  if (req.query.paymentState) q.paymentState = req.query.paymentState;
  if (req.query.minAmount) q.amount = { $gte: Number(req.query.minAmount) };
  if (req.query.search)
    q.$or = [
      { donorName: { $regex: String(req.query.search), $options: "i" } },
      { email: { $regex: String(req.query.search), $options: "i" } },
      { transactionId: { $regex: String(req.query.search), $options: "i" } },
    ];
  res.json(
    await Donation.find(q)
      .populate("campaign", "title")
      .sort({ createdAt: -1 }),
  );
});
adminRouter.get("/donations.csv", async (_req, res) => {
  const rows = await Donation.find().populate("campaign", "title").lean();
  const esc = (v: unknown) => `"${String(v ?? "").replaceAll('"', '""')}"`;
  const csv = [
    "Transaction,Date,Campaign,Donor,Email,Amount,State,Mode",
    ...rows.map((d: any) =>
      [
        d.transactionId,
        d.createdAt,
        d.campaign?.title,
        d.donorName,
        d.email,
        d.amount,
        d.paymentState,
        d.paymentMode,
      ]
        .map(esc)
        .join(","),
    ),
  ].join("\n");
  res.type("text/csv").attachment("hopebridge-donations.csv").send(csv);
});
const campaignBody = z.object({
  title: z.string().min(3),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  category: z.string().min(2),
  shortDescription: z.string().min(10),
  fullDescription: z.string().min(20),
  coverImage: z.string().refine((value) => value.startsWith("/") || z.string().url().safeParse(value).success, "Use a local asset path or valid URL"),
  targetAmount: z.number().positive(),
  amountRaised: z.number().nonnegative().default(0),
  donorCount: z.number().int().nonnegative().default(0),
  status: z.enum(["draft", "published", "archived"]),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  urgencyLabel: z.string().optional(),
  impactBreakdown: z
    .array(
      z.object({
        label: z.string(),
        percentage: z.number().optional(),
        description: z.string().optional(),
      }),
    )
    .default([]),
  gallery: z.array(z.string().url()).default([]),
});
adminRouter.post(
  "/campaigns",
  validate(campaignBody),
  async (req: AuthRequest, res) => {
    const item = await Campaign.create(req.body);
    await log(req, "create", "campaign", item.id);
    res.status(201).json(item);
  },
);
adminRouter.put(
  "/campaigns/:id",
  validate(campaignBody.partial()),
  async (req: AuthRequest, res) => {
    const item = await Campaign.findByIdAndUpdate(
      String(req.params.id),
      req.body,
      { returnDocument: "after", runValidators: true },
    );
    if (!item) return res.status(404).json({ message: "Campaign not found" });
    await log(req, "update", "campaign", item.id);
    res.json(item);
  },
);
adminRouter.delete("/campaigns/:id", async (req: AuthRequest, res) => {
  const item = await Campaign.findByIdAndUpdate(
    String(req.params.id),
    { status: "archived" },
    { returnDocument: "after" },
  );
  if (!item) return res.status(404).json({ message: "Campaign not found" });
  await log(req, "archive", "campaign", item.id);
  res.json(item);
});
adminRouter.get("/stories", async (_req, res) =>
  res.json(await ImpactStory.find().sort({ createdAt: -1 })),
);
adminRouter.post("/stories", async (req: AuthRequest, res) => {
  const item = await ImpactStory.create(req.body);
  await log(req, "create", "story", item.id);
  res.status(201).json(item);
});
adminRouter.put("/stories/:id", async (req: AuthRequest, res) => {
  const id = String(req.params.id);
  const item = await ImpactStory.findByIdAndUpdate(id, req.body, {
    returnDocument: "after",
    runValidators: true,
  });
  await log(req, "update", "story", id);
  res.json(item);
});
adminRouter.get("/contacts", async (_req, res) =>
  res.json(await Contact.find().sort({ createdAt: -1 })),
);
adminRouter.patch(
  "/contacts/:id",
  validate(z.object({ status: z.enum(["new", "read", "resolved"]) })),
  async (req: AuthRequest, res) => {
    const id = String(req.params.id);
    const item = await Contact.findByIdAndUpdate(id, req.body, { returnDocument: "after" });
    await log(req, "update", "contact", id);
    res.json(item);
  },
);
adminRouter.put("/settings", async (req: AuthRequest, res) => {
  const item = await Settings.findOneAndUpdate({ key: "ngo" }, req.body, {
    upsert: true,
    returnDocument: "after",
    runValidators: true,
  });
  await log(req, "update", "settings", item.id);
  res.json(item);
});
