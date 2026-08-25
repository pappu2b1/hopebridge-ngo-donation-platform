import mongoose, { Schema } from "mongoose";
const impactItem = new Schema(
  {
    label: { type: String, required: true },
    percentage: { type: Number, min: 0, max: 100 },
    description: String,
  },
  { _id: false },
);
const campaignSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    category: { type: String, required: true },
    shortDescription: { type: String, required: true },
    fullDescription: { type: String, required: true },
    coverImage: { type: String, required: true },
    targetAmount: { type: Number, required: true, min: 1 },
    amountRaised: { type: Number, default: 0, min: 0 },
    donorCount: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    urgencyLabel: String,
    impactBreakdown: [impactItem],
    gallery: [String],
    relatedStoryIds: [{ type: Schema.Types.ObjectId, ref: "ImpactStory" }],
  },
  { timestamps: true },
);
export const Campaign = mongoose.model("Campaign", campaignSchema);
const donationSchema = new Schema(
  {
    transactionId: { type: String, unique: true, sparse: true, index: true },
    idempotencyKey: { type: String, required: true, unique: true, index: true },
    campaign: { type: Schema.Types.ObjectId, ref: "Campaign", required: true },
    frequency: { type: String, enum: ["one-time", "monthly"], required: true },
    amount: { type: Number, required: true, min: 100 },
    donorName: { type: String, required: true },
    email: { type: String, required: true, lowercase: true },
    phone: { type: String, required: true },
    message: { type: String, maxlength: 500 },
    anonymous: { type: Boolean, default: false },
    consent: { type: Boolean, required: true },
    paymentState: {
      type: String,
      enum: ["processing", "successful", "failed", "cancelled"],
      default: "processing",
    },
    paymentMode: { type: String, enum: ["demo"], default: "demo" },
    receiptNumber: String,
    completedAt: Date,
  },
  { timestamps: true },
);
export const Donation = mongoose.model("Donation", donationSchema);
const storySchema = new Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    excerpt: { type: String, required: true },
    body: { type: String, required: true },
    image: { type: String, required: true },
    beforeLabel: String,
    afterLabel: String,
    featured: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "published",
    },
  },
  { timestamps: true },
);
export const ImpactStory = mongoose.model("ImpactStory", storySchema);
const adminSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: { type: String, default: "admin" },
  },
  { timestamps: true },
);
export const Admin = mongoose.model("Admin", adminSchema);
const contactSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    status: { type: String, enum: ["new", "read", "resolved"], default: "new" },
  },
  { timestamps: true },
);
export const Contact = mongoose.model("Contact", contactSchema);
const settingsSchema = new Schema(
  {
    key: { type: String, unique: true, default: "ngo" },
    ngoName: { type: String, default: "HopeBridge Foundation" },
    tagline: {
      type: String,
      default: "Every contribution creates measurable change.",
    },
    email: { type: String, default: "hello@hopebridge.demo" },
    phone: { type: String, default: "+91 90000 00000" },
    address: { type: String, default: "Demo Office, Bengaluru, India" },
    suggestedAmounts: { type: [Number], default: [500, 1000, 2500, 5000] },
  },
  { timestamps: true },
);
export const Settings = mongoose.model("Settings", settingsSchema);
const auditSchema = new Schema(
  {
    admin: { type: Schema.Types.ObjectId, ref: "Admin" },
    action: String,
    entity: String,
    entityId: String,
    metadata: Schema.Types.Mixed,
  },
  { timestamps: true },
);
export const AuditLog = mongoose.model("AuditLog", auditSchema);
