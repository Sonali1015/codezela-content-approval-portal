import "dotenv/config";
import bcrypt from "bcryptjs";
import {
  CampaignStatus,
  ContentStatus,
  ContentType,
  PrismaClient,
  SocialChannel,
} from "@prisma/client";
import { hashToken } from "../src/utils/token";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = "Sonalijayakodi2000@gmail.com".toLowerCase();
  const passwordHash = await bcrypt.hash("Admin@12345", 12);

  const admin = await prisma.teamUser.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "Sonali Jayakodi",
      initials: "SJ",
      email: adminEmail,
      passwordHash,
      role: "Admin",
    },
  });

  const existingClients = await prisma.client.count();
  if (existingClients > 0) {
    console.log("Database already seeded. Skipping sample data.");
    return;
  }

  const baurs = await prisma.client.create({
    data: {
      name: "Baurs Travels",
      industry: "Travel & Hospitality",
      contactName: "Nadia Fernando",
      contactEmail: "nadia@baurstravels.lk",
      handle: "@baurstravels",
    },
  });

  const campaign = await prisma.campaign.create({
    data: {
      clientId: baurs.id,
      name: "January 2027 Campaign",
      month: 1,
      year: 2027,
      dateRangeLabel: "Jan 1 - Jan 31, 2027",
      reviewDueDate: "Dec 28, 2026",
      managerName: admin.name,
      status: CampaignStatus.ACTIVE,
      bannerUrl: "/artwork/baurs-banner.jpg",
    },
  });

  await prisma.campaignReviewLink.create({
    data: {
      campaignId: campaign.id,
      tokenHash: hashToken("baurs-jan-2027"),
      isRevoked: false,
    },
  });

  await prisma.contentItem.create({
    data: {
      campaignId: campaign.id,
      title: "Facebook Tour Offer — Southern Coast",
      channel: SocialChannel.FACEBOOK,
      contentType: ContentType.SINGLE_IMAGE,
      plannedPublicationAt: new Date("2027-01-08T04:30:00.000Z"),
      currentVersionNumber: 1,
      currentStatus: ContentStatus.AWAITING_REVIEW,
      versions: {
        create: {
          versionNumber: 1,
          captionText:
            "Escape to Sri Lanka's sun-kissed Southern Coast this January with Baurs Travels.",
          hashtags: "#BaursTravels #SriLanka #SouthernCoast",
          createdByTeamUserId: admin.id,
          submittedForReviewAt: new Date(),
          assets: {
            create: {
              storageKey: "seed/baurs-fb-offer.jpg",
              fileName: "baurs-fb-offer.jpg",
              mimeType: "image/jpeg",
              fileSizeLabel: "1.2 MB",
              url: "/artwork/baurs-fb-offer.jpg",
            },
          },
        },
      },
    },
  });

  await prisma.contentItem.create({
    data: {
      campaignId: campaign.id,
      title: "Instagram Carousel — Ella & Hill Country",
      channel: SocialChannel.INSTAGRAM,
      contentType: ContentType.CAROUSEL,
      plannedPublicationAt: new Date("2027-01-14T12:30:00.000Z"),
      currentVersionNumber: 1,
      currentStatus: ContentStatus.AWAITING_REVIEW,
      versions: {
        create: {
          versionNumber: 1,
          captionText:
            "Swipe through our curated 4-day Ella & Hill Country rail escape.",
          hashtags: "#EllaSriLanka #HillCountry #BaursTravels",
          createdByTeamUserId: admin.id,
          submittedForReviewAt: new Date(),
          assets: {
            create: [
              {
                storageKey: "seed/ella-slide-1.jpg",
                fileName: "ella-slide-1.jpg",
                mimeType: "image/jpeg",
                fileSizeLabel: "980 KB",
                url: "/artwork/ella-slide-1.jpg",
                slideOrder: 1,
                slideLabel: "Cover Slide",
              },
              {
                storageKey: "seed/ella-slide-2.jpg",
                fileName: "ella-slide-2.jpg",
                mimeType: "image/jpeg",
                fileSizeLabel: "1.1 MB",
                url: "/artwork/ella-slide-2.jpg",
                slideOrder: 2,
                slideLabel: "Departure Schedule",
              },
            ],
          },
        },
      },
    },
  });

  await prisma.contentItem.create({
    data: {
      campaignId: campaign.id,
      title: "LinkedIn Article — Sustainable Luxury Travel 2027",
      channel: SocialChannel.LINKEDIN,
      contentType: ContentType.ARTICLE_POST,
      plannedPublicationAt: new Date("2027-01-22T03:30:00.000Z"),
      currentVersionNumber: 1,
      currentStatus: ContentStatus.AWAITING_REVIEW,
      versions: {
        create: {
          versionNumber: 1,
          captionText:
            "How eco-conscious boutique itineraries are shaping inbound tourism in 2027.",
          hashtags: "#SustainableTourism #Hospitality #SriLanka",
          createdByTeamUserId: admin.id,
          submittedForReviewAt: new Date(),
          assets: {
            create: {
              storageKey: "seed/linkedin-article.jpg",
              fileName: "linkedin-article.jpg",
              mimeType: "image/jpeg",
              fileSizeLabel: "1.4 MB",
              url: "/artwork/linkedin-article.jpg",
            },
          },
        },
      },
    },
  });

  console.log("Seeded Admin user and January 2027 Baurs Travels campaign.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
