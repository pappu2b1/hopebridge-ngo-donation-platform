import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryReplSet } from "mongodb-memory-server";
import bcrypt from "bcryptjs";
import { app } from "../app.js";
import { Admin, Campaign, Contact, Donation } from "../models/index.js";
let mongo: MongoMemoryReplSet | undefined;
let campaignId: string;
beforeAll(async () => {
  mongo = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  await mongoose.connect(mongo.getUri());
});
afterAll(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});
beforeEach(async () => {
  await Promise.all(
    Object.values(mongoose.connection.collections).map((c) => c.deleteMany({})),
  );
  const c = await Campaign.create({
    title: "Test Learning Campaign",
    slug: "test-learning",
    category: "Education",
    shortDescription: "A sufficiently descriptive test campaign.",
    fullDescription:
      "A detailed test campaign used only for automated integration coverage.",
    coverImage: "https://example.test/image.jpg",
    targetAmount: 10000,
    status: "published",
    startDate: new Date(),
    endDate: new Date(Date.now() + 86400000),
  });
  campaignId = c.id;
  await Admin.create({
    name: "Admin",
    email: "admin@test.dev",
    passwordHash: await bcrypt.hash("StrongPassword123!", 10),
  });
});
const input = () => ({
  idempotencyKey: crypto.randomUUID(),
  campaign: campaignId,
  frequency: "one-time",
  amount: 1000,
  donorName: "Test Donor",
  email: "donor@test.dev",
  phone: "+91 90000 00000",
  anonymous: false,
  consent: true,
});
describe("donations", () => {
  it("validates donation input", async () => {
    const r = await request(app)
      .post("/api/donations")
      .send({ ...input(), amount: 10, email: "bad" });
    expect(r.status).toBe(400);
  });
  it("completes a demo payment and updates the campaign", async () => {
    const created = await request(app).post("/api/donations").send(input());
    const paid = await request(app)
      .post(`/api/donations/${created.body._id}/payment`)
      .send({ outcome: "success" });
    expect(paid.status).toBe(200);
    expect(paid.body.paymentMode).toBe("demo");
    expect(paid.body.transactionId).toMatch(/^HBD-/);
    expect((await Campaign.findById(campaignId))!.amountRaised).toBe(1000);
  });
  it("records failed payment without updating campaign", async () => {
    const created = await request(app).post("/api/donations").send(input());
    const failed = await request(app)
      .post(`/api/donations/${created.body._id}/payment`)
      .send({ outcome: "failed" });
    expect(failed.body.paymentState).toBe("failed");
    expect((await Campaign.findById(campaignId))!.amountRaised).toBe(0);
  });
  it("prevents duplicate submission and duplicate campaign increment", async () => {
    const body = input();
    const a = await request(app).post("/api/donations").send(body);
    const b = await request(app).post("/api/donations").send(body);
    expect(b.body._id).toBe(a.body._id);
    await request(app)
      .post(`/api/donations/${a.body._id}/payment`)
      .send({ outcome: "success" });
    await request(app)
      .post(`/api/donations/${a.body._id}/payment`)
      .send({ outcome: "success" });
    expect((await Campaign.findById(campaignId))!.donorCount).toBe(1);
  });
});
describe("admin and public APIs", () => {
  it("authenticates admin and protects routes", async () => {
    expect((await request(app).get("/api/admin/dashboard")).status).toBe(401);
    const login = await request(app)
      .post("/api/admin/login")
      .send({ email: "admin@test.dev", password: "StrongPassword123!" });
    expect(login.status).toBe(200);
    expect(
      (
        await request(app)
          .get("/api/admin/dashboard")
          .set("Authorization", `Bearer ${login.body.token}`)
      ).status,
    ).toBe(200);
  });
  it("supports campaign CRUD", async () => {
    const login = await request(app)
      .post("/api/admin/login")
      .send({ email: "admin@test.dev", password: "StrongPassword123!" });
    const token = login.body.token;
    const made = await request(app)
      .post("/api/admin/campaigns")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Water Access",
        slug: "water-access",
        category: "Water",
        shortDescription: "A valid short campaign description.",
        fullDescription:
          "A sufficiently detailed campaign description for testing create operations.",
        coverImage: "https://example.test/water.jpg",
        targetAmount: 5000,
        status: "draft",
        startDate: new Date(),
        endDate: new Date(Date.now() + 86400000),
        impactBreakdown: [],
        gallery: [],
      });
    expect(made.status).toBe(201);
    expect(
      (
        await request(app)
          .put(`/api/admin/campaigns/${made.body._id}`)
          .set("Authorization", `Bearer ${token}`)
          .send({ status: "published" })
      ).body.status,
    ).toBe("published");
    expect(
      (
        await request(app)
          .delete(`/api/admin/campaigns/${made.body._id}`)
          .set("Authorization", `Bearer ${token}`)
      ).body.status,
    ).toBe("archived");
  });
  it("accepts contact form submissions", async () => {
    const r = await request(app)
      .post("/api/contact")
      .send({
        name: "Test User",
        email: "user@test.dev",
        subject: "Campaign question",
        message: "Please share more detail about this campaign.",
      });
    expect(r.status).toBe(201);
    expect(await Contact.countDocuments()).toBe(1);
  });
});
