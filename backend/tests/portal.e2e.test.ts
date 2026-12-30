import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { after, describe, it } from "node:test";
import request from "supertest";
import { app } from "../src/app";
import { prisma } from "../src/config/prisma";
import { PRIVATE_STORAGE_DIR } from "../src/modules/uploads/uploads.routes";

describe("Codezela Content Approval Portal — Functional & Security E2E", () => {
  let adminCookie = "";
  let createdClientId = "";
  let createdCampaignId = "";
  let createdLinkId = "";
  let reviewToken = "";
  let fbItemId = "";
  let igItemId = "";
  let liItemId = "";
  let uploadedStorageKey = "";

  after(async () => {
    // Clean up test records & uploaded file
    if (createdCampaignId) {
      await prisma.contentItem.deleteMany({
        where: { campaignId: createdCampaignId },
      });
      await prisma.campaign.deleteMany({ where: { id: createdCampaignId } });
    }
    if (createdClientId) {
      await prisma.client.deleteMany({ where: { id: createdClientId } });
    }
    if (uploadedStorageKey) {
      const filePath = path.join(PRIVATE_STORAGE_DIR, uploadedStorageKey);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    await prisma.$disconnect();
  });

  it("returns 200 on GET /health", async () => {
    const res = await request(app).get("/health");
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });

  it("blocks unauthenticated access to /api/admin/clients", async () => {
    const res = await request(app).get("/api/admin/clients");
    assert.equal(res.status, 401);
    assert.equal(res.body.error.code, "UNAUTHORIZED");
  });

  it("rejects invalid admin credentials and signs in with valid credentials", async () => {
    const badRes = await request(app)
      .post("/api/admin/auth/login")
      .send({ email: "Sonalijayakodi2000@gmail.com", password: "wrong-password" });
    assert.equal(badRes.status, 401);

    const goodRes = await request(app)
      .post("/api/admin/auth/login")
      .send({ email: "Sonalijayakodi2000@gmail.com", password: "Admin@12345" });
    assert.equal(goodRes.status, 200);
    assert.equal(goodRes.body.success, true);

    const cookies = goodRes.headers["set-cookie"];
    assert.ok(Array.isArray(cookies) && cookies.length > 0);
    adminCookie = cookies[0].split(";")[0];
  });

  it("creates client, campaign, 3 content items, and private review link", async () => {
    const clientRes = await request(app)
      .post("/api/admin/clients")
      .set("Cookie", adminCookie)
      .send({
        name: "E2E Test Travels",
        industry: "Travel",
        contactName: "Test Reviewer",
        contactEmail: "reviewer@e2etest.lk",
        handle: "@e2etravels",
      });
    assert.equal(clientRes.status, 201);
    createdClientId = clientRes.body.data.client.id;

    const campRes = await request(app)
      .post("/api/admin/campaigns")
      .set("Cookie", adminCookie)
      .send({
        clientId: createdClientId,
        name: "E2E Jan 2027 Campaign",
        month: 1,
        year: 2027,
        dateRangeLabel: "Jan 1 - Jan 31, 2027",
        reviewDueDate: "Dec 28, 2026",
      });
    assert.equal(campRes.status, 201);
    createdCampaignId = campRes.body.data.campaign.id;

    const linkRes = await request(app)
      .post(`/api/admin/campaigns/${createdCampaignId}/review-links`)
      .set("Cookie", adminCookie)
      .send({ revokePrevious: true });
    assert.equal(linkRes.status, 201);
    createdLinkId = linkRes.body.data.reviewLink.id;
    reviewToken = linkRes.body.data.rawToken;
    assert.ok(reviewToken.length >= 20);

    const fbRes = await request(app)
      .post("/api/admin/content")
      .set("Cookie", adminCookie)
      .send({
        campaignId: createdCampaignId,
        title: "FB Tour Offer",
        channel: "FACEBOOK",
        contentType: "SINGLE_IMAGE",
        plannedPublicationAt: "2027-01-08T04:30:00.000Z",
        captionText: "Southern Coast Offer",
        submitForReview: true,
      });
    assert.equal(fbRes.status, 201);
    fbItemId = fbRes.body.data.item.id;

    const igRes = await request(app)
      .post("/api/admin/content")
      .set("Cookie", adminCookie)
      .send({
        campaignId: createdCampaignId,
        title: "IG Carousel",
        channel: "INSTAGRAM",
        contentType: "CAROUSEL",
        plannedPublicationAt: "2027-01-14T12:30:00.000Z",
        captionText: "Hill Country Rail Escape",
        submitForReview: true,
      });
    assert.equal(igRes.status, 201);
    igItemId = igRes.body.data.item.id;

    const liRes = await request(app)
      .post("/api/admin/content")
      .set("Cookie", adminCookie)
      .send({
        campaignId: createdCampaignId,
        title: "LinkedIn Article",
        channel: "LINKEDIN",
        contentType: "ARTICLE_POST",
        plannedPublicationAt: "2027-01-22T03:30:00.000Z",
        captionText: "Sustainable Luxury Travel",
        submitForReview: true,
      });
    assert.equal(liRes.status, 201);
    liItemId = liRes.body.data.item.id;
  });

  it("runs client approval, slide comment, v2 revision, and stale-version protection", async () => {
    // 1. Client opens valid review link
    const viewRes = await request(app).get(`/api/review/${reviewToken}`);
    assert.equal(viewRes.status, 200);
    assert.equal(viewRes.body.data.contentItems.length, 3);

    // 2. Client approves FB post v1
    const fbApprove = await request(app)
      .post(`/api/review/${reviewToken}/items/${fbItemId}/decision`)
      .send({
        versionNumber: 1,
        reviewerName: "Nadia",
        decision: "approved",
      });
    assert.equal(fbApprove.status, 200);
    assert.equal(fbApprove.body.data.item.currentStatus, "APPROVED");

    // 3. Change request without comment must be rejected
    const missingComment = await request(app)
      .post(`/api/review/${reviewToken}/items/${igItemId}/decision`)
      .send({
        versionNumber: 1,
        reviewerName: "Nadia",
        decision: "changes_requested",
        comment: "   ",
      });
    assert.equal(missingComment.status, 400);
    assert.equal(missingComment.body.error.code, "COMMENT_REQUIRED");

    // 4. Client adds slide-specific comment on Slide 2 & requests changes
    const slideComment = await request(app)
      .post(`/api/review/${reviewToken}/comments`)
      .send({
        itemId: igItemId,
        versionNumber: 1,
        reviewerName: "Nadia",
        commentText: "Fix departure date on slide 2",
        slideOrder: 2,
      });
    assert.equal(slideComment.status, 201);
    assert.equal(slideComment.body.data.comment.slideOrder, 2);

    const igChanges = await request(app)
      .post(`/api/review/${reviewToken}/items/${igItemId}/decision`)
      .send({
        versionNumber: 1,
        reviewerName: "Nadia",
        decision: "changes_requested",
        comment: "Please update slide 2 departure date.",
      });
    assert.equal(igChanges.status, 200);
    assert.equal(igChanges.body.data.item.currentStatus, "CHANGES_REQUESTED");

    // 5. Team uploads IG Carousel v2 and submits for review
    const v2Res = await request(app)
      .post(`/api/admin/content/${igItemId}/versions`)
      .set("Cookie", adminCookie)
      .send({
        captionText: "Hill Country Rail Escape (Updated Departure)",
        hashtags: "#Updated",
        submitForReview: true,
      });
    assert.equal(v2Res.status, 201);
    assert.equal(v2Res.body.data.item.currentVersionNumber, 2);
    assert.equal(v2Res.body.data.item.currentStatus, "AWAITING_REVIEW");

    // 6. Stale tab trying to approve v1 must fail with 409 STALE_VERSION
    const staleRes = await request(app)
      .post(`/api/review/${reviewToken}/items/${igItemId}/decision`)
      .send({
        versionNumber: 1,
        reviewerName: "Nadia",
        decision: "approved",
      });
    assert.equal(staleRes.status, 409);
    assert.equal(staleRes.body.error.code, "STALE_VERSION");

    // 7. Client approves IG Carousel v2
    const igApproveV2 = await request(app)
      .post(`/api/review/${reviewToken}/items/${igItemId}/decision`)
      .send({
        versionNumber: 2,
        reviewerName: "Nadia",
        decision: "approved",
      });
    assert.equal(igApproveV2.status, 200);
    assert.equal(igApproveV2.body.data.item.currentStatus, "APPROVED");

    // 8. Verify version history retains v1 decision & LinkedIn remains AWAITING_REVIEW
    const historyRes = await request(app)
      .get(`/api/admin/content/${igItemId}`)
      .set("Cookie", adminCookie);
    assert.equal(historyRes.status, 200);
    assert.equal(historyRes.body.data.item.versions.length, 2);

    const liRes = await request(app)
      .get(`/api/admin/content/${liItemId}`)
      .set("Cookie", adminCookie);
    assert.equal(liRes.body.data.item.currentStatus, "AWAITING_REVIEW");

    // 9. Verify CSV export contains our campaign rows
    const csvRes = await request(app)
      .get(`/api/admin/reports/export.csv?campaignId=${createdCampaignId}`)
      .set("Cookie", adminCookie);
    assert.equal(csvRes.status, 200);
    assert.match(csvRes.text, /FB Tour Offer/);
    assert.match(csvRes.text, /IG Carousel/);
  });

  it("enforces private upload validation and link revocation", async () => {
    // Invalid file type rejected
    const badUpload = await request(app)
      .post("/api/admin/uploads")
      .set("Cookie", adminCookie)
      .attach("files", Buffer.from("MZ-fake-exe"), {
        filename: "malware.exe",
        contentType: "application/x-msdownload",
      });
    assert.equal(badUpload.status, 400);
    assert.equal(badUpload.body.error.code, "INVALID_FILE_TYPE");

    // Valid PNG upload succeeds and is private (401 without admin cookie)
    const pngBytes = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ]);
    const goodUpload = await request(app)
      .post("/api/admin/uploads")
      .set("Cookie", adminCookie)
      .attach("files", pngBytes, {
        filename: "test-artwork.png",
        contentType: "image/png",
      });
    assert.equal(goodUpload.status, 201);
    uploadedStorageKey = goodUpload.body.data.assets[0].storageKey;

    const unauthFile = await request(app).get(
      `/api/admin/uploads/${uploadedStorageKey}`
    );
    assert.equal(unauthFile.status, 401);

    const authFile = await request(app)
      .get(`/api/admin/uploads/${uploadedStorageKey}`)
      .set("Cookie", adminCookie);
    assert.equal(authFile.status, 200);

    // Revoking the link stops access immediately
    const revokeRes = await request(app)
      .post(
        `/api/admin/campaigns/${createdCampaignId}/review-links/${createdLinkId}/revoke`
      )
      .set("Cookie", adminCookie);
    assert.equal(revokeRes.status, 200);

    const afterRevoke = await request(app).get(`/api/review/${reviewToken}`);
    assert.equal(afterRevoke.status, 403);
    assert.equal(afterRevoke.body.error.code, "LINK_REVOKED");

    const invalidLink = await request(app).get("/api/review/non-existent-xyz");
    assert.equal(invalidLink.status, 404);
    assert.equal(invalidLink.body.error.code, "LINK_INVALID");
  });
});
