# Codezela Content Portal — Design System & Style Guide (`STYLE.md`)

> Single source of truth for visual design, UI components, layout architecture, and UX patterns across all **Admin** and **Client** interfaces of the Codezela Client Content Review & Approval Portal.

---

## 1. Brand & Aesthetic Direction

- **Brand:** CodeZela — Content Portal
- **Aesthetic:** High-contrast dark plum/obsidian outer shell framing a crisp, pure-white rounded application canvas, accented by electric magenta/violet primary actions.
- **Tone:** Modern, agency-grade, calm, and decisive — minimizing clutter so content artwork, captions, and approval decisions take center stage.

---

## 2. Color Palette & Tokens

### 2.1 Surfaces & Backgrounds
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--bg-shell` | `#0F0B14` | Deep obsidian base of outer shell & sidebar |
| `--bg-shell-glow` | `#2E0B47` | Radial/linear purple glow in sidebar & auth hero |
| `--bg-canvas` | `#FFFFFF` | Main rounded content canvas (`rounded-3xl` / `24px`) |
| `--bg-surface-subtle` | `#F7F7F9` | Search bar, empty comment box, upload dropzone, table header hover |
| `--bg-card-dark` | `#14151A` | Dark KPI stat cards & dark secondary buttons (`+ New campaign`, `List` toggle) |
| `--bg-card-dark-icon` | `#22192B` | Subtle dark-purple icon badge inside dark KPI cards |
| `--bg-card-dark-danger` | `#2A151B` | Subtle dark-red icon badge inside attention/pending KPI cards |
| `--bg-tint-magenta` | `#FBF2FF` | Selected campaign card tint, publishing date pill, active lavender highlights |

### 2.2 Brand & Accent Colors
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--accent-primary` | `#D900FF` | Primary pill CTAs (`+ Add Client`, `Send for review`, `Approve Post`, `Sign In`) |
| `--accent-primary-hover` | `#BF00E0` | Hover state for primary magenta buttons |
| `--accent-text` | `#B800DB` | Links (`Open Client Workspace`, `View Calendar`, `View All`, `Forget Password?`) |
| `--accent-progress` | `#D900FF` | Progress bar fill |

### 2.3 Text & Borders
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--text-primary` | `#111827` | Headings, card titles, primary body text |
| `--text-secondary` | `#6B7280` | Subtitles, metadata, timestamps, placeholders |
| `--text-muted` | `#9CA3AF` | Inactive tabs, table secondary labels, calendar out-of-month days |
| `--text-on-dark` | `#FFFFFF` | Sidebar labels, dark KPI numbers, auth hero headline |
| `--text-on-dark-muted` | `#D1C4DF` | Sidebar section label (`Main menu`), inactive nav items |
| `--border-light` | `#E5E7EB` | Card borders, inputs, table row dividers, calendar grid lines |
| `--border-subtle` | `#F0F0F4` | Inner panel dividers |

### 2.4 Semantic & Status Colors
Statuses must **always** pair color with a clear text label (never rely on color alone).

| Status | Pill Background | Pill Text / Border | Usage |
| :--- | :--- | :--- | :--- |
| **Approved** / **Approved v2** | `#F3E8FF` (or `#ECFDF5`) | `#A855F7` (or `#15803D`) | Approved current version (matches soft lavender-purple `Approved` / `Approved v2` badges in reference UI) |
| **Awaiting review** | `#F08A8A` / `#FEE2E2` | `#FFFFFF` / `#B91C1C` | Soft coral-rose pill (`#F08A8A` with white text on cards, `#FBEAFE` / `#9333EA` in activity list) |
| **Changes requested** | `#FFFBEB` | `#B45309` (`#F59E0B` border) | Warm amber outline/tint for change requests |
| **Draft** | `#F3F4F6` | `#4B5563` | Neutral slate for unpublished drafts |
| **Attention / Pending Metric** | — | `#DC2626` | Red KPI numeral on dark stat cards (`08`, `01`) |
| **Request Changes CTA** | `#FFFFFF` | `#926C2C` (`#D4B475` border) | Outlined warm-gold/amber secondary decision button |

---

## 3. Typography

- **Font Family:** `Plus Jakarta Sans` (headings & UI) / `Inter` (body & tabular data), fallback `system-ui, sans-serif`.
- **Scale:**
  - **Hero Headline (Auth/Gate):** `44px–48px`, `font-weight: 800`, tight leading (`1.1`)
  - **Page Title (`Dashboard`, `Baurs Travels`, `Campaign Review`):** `28px–32px`, `font-weight: 700`, tracking `-0.02em`
  - **Section Heading (`Client Campaigns`, `Content Items`):** `18px–20px`, `font-weight: 700`
  - **Card Title:** `15px–16px`, `font-weight: 600`
  - **KPI Number:** `28px–32px`, `font-weight: 700`, `tabular-nums`
  - **Body / Caption:** `14px`, `font-weight: 400`, leading `1.5`
  - **Metadata / Micro-labels (`INSTAGRAM . SINGLE IMAGE`):** `11px–12px`, `font-weight: 500`, uppercase tracking `0.04em`

---

## 4. Layout & Shell Architecture

### 4.1 App Shell (Admin & Client Portal)
- **Outer Frame:** Full-viewport dark gradient (`linear-gradient(155deg, #2A0845 0%, #120B18 45%, #0D0B12 100%)`), padding `12px` (`p-3`) on desktop so the white canvas floats inside the dark shell.
- **Left Sidebar (`240px` fixed on desktop, slide-over drawer on mobile):**
  - Top: `CodeZela` logo + `Content Portal` subtitle.
  - Section label: `Main menu` (`12px`, muted).
  - Active Nav Item: Solid `#FFFFFF` pill (`rounded-xl`), dark `#111827` text & icon, subtle shadow.
  - Inactive Nav Item: Transparent, `#D1C4DF` text, hover `bg-white/10`.
  - Bottom: `Settings` (and `Sign Out` / `Help` as applicable).
- **Main Content Canvas:**
  - `bg-white`, `rounded-2xl` to `rounded-3xl` (`24px`), `min-h-[calc(100vh-24px)]`, `p-6 lg:p-8`.
- **Top Utility Bar (inside canvas):**
  - Left: Pill/rounded search input (`Search Contents, Clients...`, `#F7F7F9` bg, `rounded-xl`).
  - Right: Notification bell icon button + User badge (`SM` black square avatar, name, and role `Administrator` or `Reviewer`).

### 4.2 Auth / Client Gate Split Layout
- **Left Column (Desktop):** Dark purple-to-obsidian radial gradient (`#4B007D` glow into `#0F0B14`), `CodeZela` logo top-left, bold two-line hero statement (`Less chasing.` / `More creating.` with `creating.` in `#D900FF`), and 2-line subtitle.
- **Right Column:** Floating white card (`rounded-3xl`, `p-8 lg:p-12`) centered vertically with generous whitespace.

---

## 5. Core Component Patterns

1. **Primary Pill Button:** `rounded-full bg-[#D900FF] hover:bg-[#BF00E0] text-white font-semibold px-5 py-2.5 text-sm transition`.
2. **Dark Secondary Pill Button:** `rounded-full bg-[#111827] hover:bg-[#1F2937] text-white font-semibold px-5 py-2.5 text-sm`.
3. **Outline Pill Button:** `rounded-full border border-[#E5E7EB] bg-white hover:bg-[#F9FAFB] text-[#111827] font-medium px-5 py-2.5 text-sm`.
4. **Dark KPI Stat Card:** `rounded-2xl bg-[#14151A] text-white p-5 flex items-start justify-between` with a `36px` rounded-lg icon badge top-right.
5. **Content Card:** `rounded-2xl border border-[#E5E7EB] bg-white overflow-hidden` with `aspect-[16/10]` artwork preview, top-left circular platform icon badge, channel/type micro-label, status pill, title, scheduled date/time, and full-width bottom action button (`Review Post` / `View approved post`).
6. **Social Post Preview Card:** Clean white frame with client header + verified blue check, platform icon, `aspect-square` or `aspect-[4/5]` artwork (with carousel slide dots/arrows when multi-slide), Instagram/Facebook/LinkedIn interaction bar, and account handle/caption.
7. **Calendar Chip:** Soft tinted block (`bg-[#F3F4F6]` Facebook, `bg-[#FBEAFE]` Instagram, `bg-[#E0E7FF]` LinkedIn) with platform icon, time, and truncated title.

---

## 6. UI/UX & Accessibility Standards

- **Responsive First:** Admin views optimize for desktop (`1280px+`) and collapse sidebar to a mobile drawer; Client views (`Overview`, `Campaign`, `Item Review`) optimize for mobile (`375px+`) with comfortable `>= 44px` tap targets and sticky/accessible decision controls.
- **Status Clarity:** Every status badge pairs color with explicit text (`Draft`, `Awaiting review`, `Changes requested`, `Approved`, `Approved v2`).
- **Safety & Confirmation:**
  - Approving a post requires a confirmation modal.
  - Requesting changes requires a non-empty comment.
  - Revoking a private review link warns that existing client access stops immediately.
- **Edge States:** Every screen handles Loading skeletons, Empty states (e.g., no items in campaign/month), and Error/Revoked-link states gracefully without blank screens.
- **Keyboard & Focus:** All interactive elements use visible `focus-visible:ring-2 focus-visible:ring-[#D900FF] focus-visible:ring-offset-2`.
