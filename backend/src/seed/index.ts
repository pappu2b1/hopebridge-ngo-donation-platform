import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { env } from "../config/env.js";
import {
  Admin,
  Campaign,
  Contact,
  Donation,
  ImpactStory,
  Settings,
} from "../models/index.js";
const campaigns = [
  [
    "Classrooms of Possibility",
    "classrooms-of-possibility",
    "Education",
    "Equip rural learning spaces with books, supplies and teacher-led reading circles.",
    "A strong classroom is more than four walls. This fictional programme equips six community schools with levelled reading materials, learning kits and locally led reading circles so every child can participate with confidence.",
    "/images/campaign-education.webp",
    1200000,
    742500,
    486,
    "Final 30 days",
  ],
  [
    "Care Within Reach",
    "care-within-reach",
    "Healthcare",
    "Bring preventive screenings and essential care closer to remote households.",
    "This demonstration mobile-health programme plans regular village routes, basic diagnostics, maternal-health guidance and referral support delivered with local health workers.",
    "/images/campaign-healthcare.webp",
    1800000,
    980000,
    317,
    "High priority",
  ],
  [
    "Nourish a Neighbourhood",
    "nourish-a-neighbourhood",
    "Food Relief",
    "Provide nutritious family food kits while strengthening local supply networks.",
    "Emergency food support should protect dignity and nutrition. This fictional campaign combines carefully planned family kits with local sourcing and follow-up support.",
    "/images/campaign-food-relief.webp",
    900000,
    635000,
    702,
    "Kits needed this month",
  ],
  [
    "Water Close to Home",
    "water-close-to-home",
    "Clean Water",
    "Build maintained filtration points and practical water-safety knowledge.",
    "This demonstration programme plans community-owned filtration points, water-quality checks and maintenance training so safe water remains dependable after installation.",
    "/images/campaign-clean-water.webp",
    2400000,
    1290000,
    268,
    "Seasonal need",
  ],
  [
    "She Builds Tomorrow",
    "she-builds-tomorrow",
    "Women’s Empowerment",
    "Support women-led collectives with practical skills, tools and market access.",
    "This fictional initiative supports women-led groups through practical enterprise training, starter tools, peer mentoring and pathways to responsible local markets.",
    "/images/campaign-women-empowerment.webp",
    1500000,
    875000,
    194,
    "Applications open",
  ],
  [
    "Rebuild With Resilience",
    "rebuild-with-resilience",
    "Disaster Relief",
    "Help affected families move from emergency relief to safer home recovery.",
    "Beyond immediate relief, this demonstration campaign plans essential kits, repair materials, technical guidance and community-led resilience measures.",
    "/images/campaign-disaster-relief.webp",
    3000000,
    1640000,
    521,
    "Recovery phase",
  ],
];
async function seed() {
  await mongoose.connect(env.MONGODB_URI);
  await Promise.all([
    Admin.deleteMany({}),
    Campaign.deleteMany({}),
    Donation.deleteMany({}),
    ImpactStory.deleteMany({}),
    Contact.deleteMany({}),
    Settings.deleteMany({}),
  ]);
  const created = await Campaign.insertMany(
    campaigns.map((c, i) => ({
      title: c[0],
      slug: c[1],
      category: c[2],
      shortDescription: c[3],
      fullDescription: c[4],
      coverImage: c[5],
      targetAmount: c[6],
      amountRaised: c[7],
      donorCount: c[8],
      urgencyLabel: c[9],
      status: "published",
      startDate: new Date(Date.now() - 30 * 86400000),
      endDate: new Date(Date.now() + (45 + i * 7) * 86400000),
      impactBreakdown: [
        {
          label: "Direct programme delivery",
          percentage: 72,
          description: "Materials, services and local programme delivery.",
        },
        {
          label: "Monitoring and support",
          percentage: 18,
          description:
            "Quality checks, local coordination and outcome tracking.",
        },
        {
          label: "Responsible operations",
          percentage: 10,
          description: "Safeguarding, systems and administration.",
        },
      ],
      gallery: [],
    })),
  );
  await ImpactStory.insertMany([
    {
      title: "A library becomes a daily habit",
      slug: "library-daily-habit",
      excerpt: "A reading corner grows into a community routine.",
      body: "Demonstration story content about reading access and local mentors.",
      image:
        "/images/impact-community-library.webp",
      featured: true,
    },
    {
      title: "Care arrives closer to home",
      slug: "care-closer-home",
      excerpt: "Preventive checks become easier to reach.",
      body: "Demonstration story content about mobile health access.",
      image:
        "/images/impact-mobile-health.webp",
    },
    {
      title: "Skills become livelihoods",
      slug: "skills-livelihoods",
      excerpt: "Practical learning supports stable income.",
      body: "Demonstration story content about women-led enterprise.",
      image:
        "/images/impact-livelihoods.webp",
    },
    {
      title: "A community rebuilds together",
      slug: "community-rebuilds",
      excerpt: "Recovery moves toward resilience.",
      body: "Demonstration story content about disaster recovery.",
      image:
        "/images/campaign-disaster-relief.webp",
    },
  ]);
  await Admin.create({
    name: "Demo Administrator",
    email: env.DEMO_ADMIN_EMAIL,
    passwordHash: await bcrypt.hash(env.DEMO_ADMIN_PASSWORD, 12),
  });
  await Settings.create({ key: "ngo" });
  await Donation.create({
    idempotencyKey: "seed-demo-donation-001",
    transactionId: "HBD-DEMO-SEED-001",
    receiptNumber: "RCT-HBD-DEMO-SEED-001",
    campaign: created[0]!._id,
    frequency: "one-time",
    amount: 1000,
    donorName: "Aarav Demo",
    email: "aarav@example.test",
    phone: "+91 90000 00001",
    anonymous: false,
    consent: true,
    paymentState: "successful",
    paymentMode: "demo",
    completedAt: new Date(),
  });
  console.log(
    "Seeded 6 campaigns, 4 stories, demo donations, settings, and admin. All content is demonstration data.",
  );
  await mongoose.disconnect();
}
seed().catch(async (e) => {
  console.error(e);
  await mongoose.disconnect();
  process.exit(1);
});
