# Codezela Client Content Review & Approval Portal

## Project Specification and AI IDE Development Guide

**Project:** Client Content Review & Approval Portal\
**Organisation:** Codezela Technologies (Pvt) Ltd\
**Primary stack required by the brief:** Next.js and PostgreSQL\
**Purpose of this document:** Give an AI coding assistant (such as
Cursor, Windsurf, GitHub Copilot Chat, or another IDE agent) the project
context, requirements, constraints, and development expectations.

------------------------------------------------------------------------

## 1. Instructions to the AI coding assistant

You are assisting with the development of the **Codezela Client Content
Review & Approval Portal**.

Before changing code:

1.  Read this document completely.
2.  Inspect the existing repository and understand its current
    structure, dependencies, conventions, and completed work.
3.  Do not replace or delete existing code without explaining why and
    obtaining approval where the change is significant.
4.  Work in small, understandable steps. Explain which files you will
    create or modify and why.
5.  Do not claim that a feature works until it has been implemented and
    tested.
6.  Do not invent business requirements. If something is unclear,
    identify the uncertainty, suggest a safe default, and ask for
    confirmation when it affects important behaviour.
7.  Keep secrets, credentials, database passwords, private tokens, and
    environment files out of Git.
8.  Prefer maintainable, typed, accessible code with server-side
    validation and clear error handling.
9.  After each meaningful task, run the relevant linting, type checks,
    and tests; report the actual results.
10. Update this document or the project README when an approved
    architectural or requirement decision changes.

**Important project sequence:** The supplied brief says to design and
test both journeys in Figma, submit the editable Figma file and
clickable desktop/mobile prototype for review, and obtain approval of
the complete design before coding the application. Do not treat a rough
mock-up as approved design.

------------------------------------------------------------------------

## 2. Project overview

Codezela currently shares social media content calendars, graphics,
captions, videos, and articles through email, WhatsApp, and Google
Drive. This creates scattered feedback, repeated follow-ups, and
confusion about which content version has been approved.

The portal centralises this process. The internal team creates client
workspaces and monthly campaigns, adds content and planned publication
dates, and shares one private review link. A client opens that link
without creating an account, reviews each item, and can approve it,
request changes, or leave it pending. The team revises content and
uploads new versions. The system retains the history of versions,
comments, and decisions.

The portal tracks approval. **It does not automatically publish content
to social networks.** The brief says the team publishes approved content
separately.

### Main goals

-   Manage multiple clients in one internal team portal.
-   Create monthly content campaigns for each client.
-   Add content for different social media channels.
-   Upload artwork, carousel slides, videos, and other supported files.
-   Add captions, article text, platform details, and planned
    publication dates.
-   Share one private review link for a campaign.
-   Let clients review without creating an account.
-   Collect approval or change requests with comments.
-   Support comments associated with a particular carousel slide.
-   Keep every comment and decision attached to the exact version
    reviewed.
-   Show the team what needs attention and what is waiting for a client.
-   Preserve version and approval history.
-   Allow the team to download a CSV approval report.

------------------------------------------------------------------------

## 3. Users and permissions

### 3.1 Team / Admin

The internal team must authenticate.

Team capabilities:

-   Sign in and sign out.
-   Add, view, edit, and select clients.
-   Create and manage monthly campaigns.
-   Add, edit, and organise content items.
-   Upload artwork and other content files.
-   Set channels and planned publication dates.
-   Preview content before sending it for review.
-   Send a campaign or item for client review.
-   Create, copy, share, and revoke a campaign's private review link.
-   View client comments and decisions.
-   Upload a revised version.
-   Resubmit a revised version for review.
-   View version and approval history.
-   Filter content by status and client.
-   Export an approval report as CSV.

### 3.2 Client / Reviewer

A client does **not** need an account for the review journey.

Client capabilities:

-   Open the private campaign link.
-   Enter their name before reviewing (as described in the brief).
-   View the campaign schedule and content status.
-   Open an individual content item.
-   Read the complete caption or article text.
-   Enlarge artwork and navigate carousel slides.
-   Approve the current version.
-   Request changes with a required comment.
-   Attach a comment to a particular carousel slide where applicable.
-   Leave an item pending by taking no decision.
-   Reopen the same campaign link to review a newly submitted version.

A client must only be able to access the campaign associated with their
valid private link. A client must never be able to browse another
client's workspace or files.

------------------------------------------------------------------------

## 4. Required screens

Design for the team's desktop workflow and the client's mobile workflow
first. Adapt both journeys to other screen sizes.

### 4.1 Team dashboard

-   Team sign-in protected.
-   Add or select a client.
-   Show campaign/content totals and status summaries.
-   Show how many items need the team's attention.
-   Show how many items need a client decision.
-   Filter by client and status.
-   Provide clear navigation to campaigns and content.

### 4.2 Campaign calendar

-   Create a monthly campaign for a selected client.
-   Display planned dates and channels.
-   Support calendar and list views.
-   Show each item's approval status.
-   Create/share a private review link.
-   Revoke a previously shared link.
-   Make link state clear (active/revoked/expired, if expiry is
    implemented).

### 4.3 Content editor

-   Create and edit a content item.
-   Select a platform/channel.
-   Set a planned publication date.
-   Add caption or article text.
-   Upload artwork, carousel slides, or supported media.
-   Reorder carousel slides.
-   Preview how content will appear for its channel.
-   Save as draft or send for review.
-   Validate required fields and file types/sizes.

### 4.4 Client overview

-   Accessible through a valid private campaign link without an account.
-   Ask the reviewer to enter their name.
-   Show the campaign schedule.
-   Show items awaiting a decision, approved, or requiring changes.
-   Make the next action obvious on mobile.

### 4.5 Item review

-   Show the full current content version.
-   Show platform, planned date, caption/article text, and artwork.
-   Enlarge artwork.
-   Swipe/navigate through carousel slides.
-   Allow approval of the current version.
-   Allow a change request with a comment.
-   Allow slide-specific feedback for carousel items.
-   Confirm when a decision/comment has been saved.
-   Prevent duplicate or stale submissions.

### 4.6 Version history

-   List versions in chronological order.
-   Identify the current version.
-   Compare earlier and current versions where practical.
-   Show who submitted each version and when.
-   Show comments and decisions associated with each exact version.
-   Preserve earlier decisions even after a new version is created.
-   Allow the team to download a CSV approval report.

------------------------------------------------------------------------

## 5. Approval statuses and business rules

The brief defines these four content statuses:

  -----------------------------------------------------------------------
  Status                              Meaning
  ----------------------------------- -----------------------------------
  Draft                               Content is being prepared and is
                                      not awaiting a client decision.

  Awaiting review                     The current version has been sent
                                      to the client.

  Changes requested                   The client requested changes to the
                                      reviewed version.

  Approved                            The current version has been
                                      approved.
  -----------------------------------------------------------------------

### Mandatory rules

1.  Approval applies to a **specific version**, not permanently to the
    content item.
2.  If an approved caption, image, slide, or other reviewed content is
    edited, create a new version.
3.  A new version must receive its own client review and approval.
4.  Keep the original version and its approval decision in history.
5.  Comments and decisions must reference the exact version reviewed.
6.  A client may leave an item pending by not making a decision.
7.  A change request must include a comment explaining the requested
    change.
8.  Slide-specific feedback must reference the relevant slide and
    version.
9.  A revoked private link must stop granting access.
10. An old browser tab must not be able to approve an outdated version.
11. A campaign link must not provide access to another client's
    campaign.
12. Only the team publishes approved content, outside this portal,
    unless a future requirement explicitly adds publishing integrations.

### Suggested safe behaviour to confirm

-   When a new version is created, set the item's current status to
    Draft until the team submits it again; then set it to Awaiting
    review.
-   Preserve all prior version decisions as immutable history.
-   Require a confirmation step before approval.
-   Require a non-empty comment for a change request.
-   Do not let a reviewer approve a version that is no longer the
    current reviewable version.
-   Record timestamps in UTC and display them in the appropriate local
    time zone.
-   Define whether a campaign link has an expiry date. The brief
    requires revocation but does not specify expiry duration.

------------------------------------------------------------------------

## 6. Sample acceptance scenario from the brief

Use the January 2027 Baurs Travels campaign as a core end-to-end test.

The team creates three items:

1.  Facebook tour offer.
2.  Instagram carousel.
3.  LinkedIn article.

The client agrees to the proposed publication dates, but all three items
still require content approval.

Expected review:

-   Client approves the Facebook post.
-   Client requests correction of the departure date on slide two of the
    Instagram carousel.
-   Client leaves the LinkedIn article pending.

Expected revision:

-   Team reads the slide-specific comment.
-   Team uploads carousel version 2 with the corrected departure date.
-   Client opens the same private link.
-   Client reviews the corrected slide and approves version 2.
-   LinkedIn article remains Awaiting review.

The system must show the Facebook post and Instagram carousel as
approved for their respective current versions, while the LinkedIn
article remains pending review. The history must retain the carousel's
earlier version and change request.

------------------------------------------------------------------------

## 7. Technical direction

### Required by the supplied brief

-   **Next.js** for the application.
-   **PostgreSQL** for persistent data storage.

### Recommended implementation choices (confirm before adopting)

-   TypeScript for type safety.
-   Next.js App Router.
-   A maintained PostgreSQL ORM such as Prisma or Drizzle.
-   A maintained authentication solution for internal team accounts.
-   Private object/file storage for uploaded media.
-   Schema validation for server inputs.
-   Automated tests for access control, versioning, and approval flows.

Do not assume that a local public folder is suitable for private client
uploads. Uploaded files must be stored privately and served only after
server-side authorization.

Do not commit `.env` files or secrets. Provide an `.env.example`
containing variable names and safe placeholders only.

------------------------------------------------------------------------

## 8. Suggested data model

This is an initial engineering proposal, not a complete schema mandated
by the brief. Review relationships and constraints before
implementation.

### Core entities

**TeamUser** - id - name - email (unique) - password/authentication
provider fields as appropriate - createdAt - updatedAt

**Client** - id - name - contact details if required - createdAt -
updatedAt

**Campaign** - id - clientId - name - month - year - status -
createdAt - updatedAt

**CampaignReviewLink** - id - campaignId - tokenHash (store a hash
rather than the raw secret token) - isRevoked - expiresAt (if expiry is
adopted) - createdAt - revokedAt

**ContentItem** - id - campaignId - title - platform/channel -
contentType (for example, single image, carousel, video, article) -
plannedPublicationAt - currentVersionId (or another clearly defined
current-version relationship) - currentStatus - createdAt - updatedAt

**ContentVersion** - id - contentItemId - versionNumber - caption/text
content - createdByTeamUserId - submittedForReviewAt - createdAt

**ContentAsset** - id - contentVersionId - storageKey -
originalFileName - mimeType - fileSize - slideOrder (nullable for
non-carousel assets) - createdAt

**ReviewComment** - id - contentVersionId - reviewerName - commentText -
slide reference/order (nullable) - createdAt

**ApprovalDecision** - id - contentVersionId - reviewerName - decision
(approved or changes requested) - comment reference or decision
comment - createdAt

The final schema may differ, but it must preserve the exact version
relationship for every comment and decision. Add appropriate foreign
keys, indexes, uniqueness constraints, and deletion rules. Avoid
deleting historical versions or decisions as a side effect of editing
current content.

------------------------------------------------------------------------

## 9. Security and privacy requirements

Security is a core requirement, not a later enhancement.

### Authentication and authorisation

-   Protect every team/admin page and server action/API endpoint.
-   Check permissions on the server, not only by hiding UI elements.
-   Ensure a team user can access only the permitted internal workspace.
-   Ensure a private link grants access only to its associated campaign.
-   Never trust a campaign ID, content ID, or client ID supplied by the
    browser without checking access.

### Private review links

-   Generate high-entropy, cryptographically secure random tokens.
-   Store only a secure hash of the token where practical.
-   Do not expose sequential database IDs as access credentials.
-   Support immediate revocation.
-   Check link validity and revocation on every protected request.
-   Apply rate limiting to token-based access and review submissions.
-   Avoid putting private token values in analytics, logs, or error
    messages.
-   Use HTTPS in production.

### Prevent outdated approvals

When a reviewer submits a decision, the server must verify that:

-   The review link is still valid and not revoked.
-   The campaign and content item belong to that link.
-   The submitted version is still the current version eligible for
    review.
-   The item is awaiting review.
-   The decision is valid for the current state.

Use a database transaction or equivalent concurrency-safe operation so a
stale tab cannot approve an older version after a newer version has been
submitted.

### File uploads

-   Store client uploads privately.
-   Validate file size, file type, and actual file content where
    practical.
-   Generate safe storage names; do not trust user-provided filenames.
-   Do not allow executable uploads.
-   Enforce access checks when uploading, viewing, downloading, or
    deleting files.
-   Use short-lived signed URLs or an authenticated file-serving
    endpoint.
-   Set sensible upload limits and communicate failures clearly.

### General security

-   Validate all server inputs.
-   Use parameterised database operations/ORM-safe queries.
-   Protect against cross-site scripting and cross-site request forgery
    as appropriate to the architecture.
-   Avoid leaking stack traces or secrets to users.
-   Keep audit-relevant history.
-   Do not log passwords, raw private tokens, or sensitive content
    unnecessarily.

------------------------------------------------------------------------

## 10. User experience, accessibility, and error states

The application must be easy to use on phones and desktops.

Consider:

-   Responsive layouts.
-   Clear, text-labelled statuses; do not rely on colour alone.
-   Sufficient colour contrast.
-   Keyboard navigation and visible focus states.
-   Accessible labels for inputs and buttons.
-   Comfortable mobile tap targets.
-   Clear confirmation after an approval or comment is saved.
-   Loading states.
-   Empty campaign/month states.
-   Failed upload states.
-   Expired or revoked link states.
-   Network/save failure states.
-   Draft comment preservation if saving fails.
-   Clear validation messages.
-   Confirmation before consequential actions.
-   Useful error recovery rather than blank screens.

For the client review screen, test two possible layouts and choose the
one that keeps artwork, long captions, and decision controls easy to
reach.

------------------------------------------------------------------------

## 11. Testing requirements

At minimum, test these scenarios.

### Functional tests

-   Team can sign in and sign out.
-   Team can add/select clients.
-   Team can create a monthly campaign.
-   Team can add content, platform, assets, caption, and publication
    date.
-   Team can send content for review.
-   Client can open a valid private link without an account.
-   Client can enter a reviewer name.
-   Client can approve a version.
-   Client can request changes with a comment.
-   Client can comment on a specific carousel slide.
-   Team can upload a new version and resubmit it.
-   Client can approve the revised version.
-   Version history retains previous decisions and comments.
-   CSV report contains the correct approval information.

### Security and regression tests

-   One client cannot access another client's campaign.
-   A revoked link stops working.
-   An expired link stops working if expiry is implemented.
-   An old browser tab cannot approve an outdated version.
-   A comment or decision cannot be attached to the wrong version.
-   A reviewer cannot submit a decision for a Draft item.
-   Private files cannot be accessed by guessing a URL.
-   Invalid or oversized uploads are rejected.
-   Concurrent or repeated submissions do not create inconsistent
    decisions.
-   Test the application on mobile and desktop.

------------------------------------------------------------------------

## 12. Development phases and completion gates

### Phase 0 --- Repository and project inspection

-   Inspect the GitHub repository.
-   Confirm the existing framework and files.
-   Establish project conventions.
-   Create or update project documentation.
-   Do not overwrite existing work.

**Completion:** Repository structure and implementation plan are
understood.

### Phase 1 --- UX and Figma design

-   Map the team journey.
-   Map the client journey.
-   Design all six required screens.
-   Design desktop and mobile layouts.
-   Use reusable components and Auto Layout.
-   Prototype both journeys.
-   Include error, loading, empty, and expired-link states.
-   Test the prototype with a colleague.

**Completion:** Editable Figma file and clickable prototype reviewed and
approved by the project owner. This approval is a gate before
application coding, as stated in the brief.

### Phase 2 --- Application foundation

-   Set up Next.js and TypeScript.
-   Configure environment variables.
-   Configure PostgreSQL.
-   Add database schema and migrations.
-   Add validation and error handling.
-   Establish a maintainable folder structure.

### Phase 3 --- Team authentication and client management

-   Implement team sign-in/sign-out.
-   Protect internal routes and server operations.
-   Implement client creation and selection.

### Phase 4 --- Campaign and content management

-   Implement monthly campaigns.
-   Implement calendar/list views.
-   Implement content editor and previews.
-   Implement private media upload.

### Phase 5 --- Private client review

-   Implement secure campaign links.
-   Implement client overview.
-   Implement item review.
-   Implement approval and change requests.
-   Implement slide-specific comments.

### Phase 6 --- Version history and reports

-   Implement immutable version history.
-   Tie comments and decisions to versions.
-   Implement CSV export.

### Phase 7 --- Security, responsive testing, and release preparation

-   Complete access-control tests.
-   Complete revoked-link and stale-version tests.
-   Test private file access.
-   Test mobile and desktop.
-   Fix defects and document deployment configuration.

Do not mark a phase complete just because its screens exist. Verify its
behaviour.

------------------------------------------------------------------------

## 13. Suggested repository organisation

Adapt this to the actual repository rather than forcing a structure onto
existing code.

``` text
codezela-content-approval-portal/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── features/
│   │   │   ├── authentication/
│   │   │   ├── clients/
│   │   │   ├── campaigns/
│   │   │   ├── content/
│   │   │   ├── reviews/
│   │   │   └── reports/
│   │   ├── lib/
│   │   ├── server/
│   │   └── types/
│   ├── public/
│   └── package.json
├── docs/
│   └── PROJECT_SPECIFICATION.md
├── .gitignore
└── README.md
```

The final structure depends on whether the repository uses a single
Next.js application or a monorepo. Do not create unnecessary folders
before they are needed.

------------------------------------------------------------------------

## 14. Definition of done

A feature is complete only when:

-   Its behaviour matches an approved requirement/design.
-   Server-side permission checks are implemented where needed.
-   Inputs are validated.
-   Loading, success, empty, and error states are handled where
    relevant.
-   The layout works on mobile and desktop.
-   Accessibility has been considered.
-   Relevant tests pass.
-   Linting and type checking pass.
-   No secrets are committed.
-   Documentation is updated where necessary.

------------------------------------------------------------------------

## 15. Questions and decisions to confirm with the project owner

Do not silently invent answers to these questions:

1.  Which team roles are needed (one admin role, or multiple permission
    levels)?
2.  Can multiple client reviewers use the same campaign link, and should
    their names be individually recorded?
3.  Should private links expire automatically? If yes, after how long?
4.  Should a client approve each content item separately, or should
    there also be a campaign-level approval?
5.  Which file types and maximum upload sizes are required?
6.  Which platforms/channels must be supported initially?
7.  Is there a preferred private file-storage provider?
8.  Is there an existing brand guide, logo, colour palette, or approved
    Figma design?
9.  What time zone should publication dates use? The team is based in
    Sri Lanka, but confirm the required business rule.
10. Who is allowed to create team accounts?

Until confirmed, keep these decisions configurable where practical and
document assumptions.

------------------------------------------------------------------------

## 16. First instruction to give your IDE

Paste this prompt into your IDE's AI chat:

> Read `docs/PROJECT_SPECIFICATION.md` completely before making changes.
> First inspect the existing repository, identify the current framework,
> folder structure, dependencies, and Git status. Do not modify files
> yet. Summarise the project requirements, identify what is already
> implemented, list missing prerequisites, and propose the next smallest
> safe task. Respect the Figma approval gate in the specification: do
> not begin application feature coding until the design and prototype
> have been approved. Ask me about any important unresolved decisions
> rather than inventing requirements.

### Reminder

The supplied project brief is the source of truth for the required
business workflow. Recommendations in this document (such as the
proposed schema, token hashing, and implementation tools) are
engineering guidance to review, not additional requirements already
approved by Codezela.
