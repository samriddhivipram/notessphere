# 🌌 NotesSphere — Premium Academic Notes Sharing Platform

NotesSphere is a robust, secure, and visually stunning role-based notes sharing web application designed for students and teachers. Built as a full-stack Next.js 14 application, it implements rigorous Role-Based Access Control (RBAC), advanced security protocols, real-time analytics, interactive user engagement features, and comprehensive content moderation pipelines.

The platform is designed to streamline academic resource sharing, featuring a sleek, responsive dark-themed interface built on modern design principles with glassmorphic accents, harmonious color palettes, and fluid micro-animations powered by Framer Motion.

---

## 🏗️ Technical Architecture & Stack

```
                     ┌──────────────────────────────────────────────┐
                     │          Sleek & Responsive UI               │
                     │  (Next.js 14 App Router + Tailwind + Motion)  │
                     └──────────────────────┬───────────────────────┘
                                            │ JWT Bearer / Cookie
                                            ▼
                     ┌──────────────────────────────────────────────┐
                     │          Global Route Protection             │
                     │          (Next.js Edge Middleware)           │
                     └──────────────────────┬───────────────────────┘
                                            │ Authenticated Header
                                            ▼
                     ┌──────────────────────────────────────────────┐
                     │        Type-Safe Backend Handlers            │
                     │          (Next.js Route Handlers)            │
                     └──────────────┬───────────────────────────────┘
                                    │ Prisma ORM
                                    ▼
                     ┌──────────────────────────────────────────────┐
                     │             Relational Database              │
                     │       (SQLite for Dev / PostgreSQL ready)     │
                     └──────────────────────────────────────────────┘
```

NotesSphere is architected using a modern, decoupled but highly integrated full-stack framework:

### Frontend Layer
- **Core Framework**: **Next.js 14 (App Router)** utilizing Server Components for optimized loading and Client Components for rich interactivity.
- **State Management**: **Zustand** for lightweight, global, persistent client state (e.g., authentication status, active user sessions).
- **Data Caching & Synchronization**: **TanStack React Query (v5)** for robust query caching, optimistic UI updates, and server-client state synchronization.
- **Styling & UX**: **Tailwind CSS** paired with custom-designed component styles and **Framer Motion** for premium interactive physics, hover effects, and page transitions.
- **Component Primitives**: Optimized UI controls via **Radix UI** primitives (Dialogs, Select, Tabs, Dropdowns).

### Backend & API Layer
- **Security Middleware**: Core Next.js edge middleware validating JWTs and mapping requested paths to a strict **Route Permission Matrix**.
- **API Architecture**: Type-safe RESTful API endpoints using Next.js Route Handlers.
- **Input Validation**: Highly declarative validation schemas powered by **Zod** to prevent malformed payloads, injection, or invalid ranges (e.g., rating limiters).
- **File Upload Engine**: Robust local file persistence using custom storage abstractions (`src/lib/storage.ts`), with modular S3 interfaces prepared for production deployment.

### Database & Persistence
- **ORM**: **Prisma ORM (v5)** supplying a completely type-safe query builder, custom index optimizations, and database migrators.
- **Database Engine**: **SQLite** (preconfigured as a single `dev.db` file for seamless local setup), easily swappable to **PostgreSQL** in production simply by altering the provider and connection string in the `.env` file.

---

## 🔒 Security & RBAC Guardrails

NotesSphere takes application security seriously and implements defensive mechanisms in line with OWASP guidelines:

* **Role-Based Access Control**: Route validation is handled at the **Edge** via `src/middleware.ts` before requests hit database logic. Downstream routes inherit verified headers (`x-user-id`, `x-user-role`, etc.) to prevent IDOR (Insecure Direct Object Reference) vulnerabilities.
* **JWT Authentication**: Built on the lightweight and secure `jose` library. Tokens are signed using a HS256 algorithm with a strict **24-hour expiration window** and are stored securely as client-side Bearer headers and cookies.
* **Brute-Force Lockout Defense**: Implements a failed login counter. If a user inputs 5 consecutive incorrect passwords, the account is locked for **15 minutes**. Lockouts are securely handled via SQLite/PostgreSQL `lockedUntil` timestamps and are fully audit-logged.
* **Credential Protection**: One-way salt hashing using **BcryptJS** protects stored credentials. API endpoints implement strict non-enumeration policies, returning generic 401s for login discrepancies.
* **File Upload Protections (OWASP)**: Rigorous triple-check validation on student uploads:
  1. **MIME-Type Validation**: Restricts uploads strictly to `application/pdf`, `application/vnd.openxmlformats-officedocument.wordprocessingml.document` (DOCX), `application/vnd.openxmlformats-officedocument.presentationml.presentation` (PPTX), `image/png`, and `image/jpeg`.
  2. **Extension Spoofing Detection**: Checks both MIME metadata and absolute file extension formats.
  3. **File Size Caps**: Rejects any file larger than **50 MB** immediately.

---

## 💎 Features by User Role

### 🎓 The Student Experience
* **Secure Registration & Logins**: Multi-step register and login forms with real-time Zod-based password strength indicators.
* **Rigorous Note Upload**: Students can submit notes, selecting subject categories and appending custom topic tags. Uploads are labeled `PENDING_REVIEW` and enter the teacher validation pipeline.
* **Curated Browsing & Smart Search**: Rich browse page supporting instant title and description filtering, subject categorization, and sorting (by date, total downloads, or rating averages).
* **Safe Downloading**: Generates time-bounded, secure download links. Download events dynamically increment counters on the database.
* **Academic Interactions**:
  - **Idempotent Bookmarking**: One-click bookmarking to build a personalized study list, securely managed with database-level unique constraints.
  - **Aggregated Ratings**: 1-5 star ratings. The platform automatically blocks students from rating their own uploaded notes, and aggregates rating averages in real-time.
  - **Threaded Comments**: Interactive comment feeds allowing questions and nested responses.
* **In-App Notifications**: Receive notifications when uploaded notes are approved, rejected, commented on, or downloaded.
* **Community Requests**: Request specific notes from peers. Students can upvote active requests to signal high demand.

### 👩‍🏫 The Teacher Experience
* **Instant Lecture Publishing**: Upload notes directly as teacher lectures/slides, bypassing the review queue and publishing them to students instantly as `APPROVED`.
* **Real-Time Moderation Queue**: FIFO-ordered review board displaying all student submissions pending review.
* **Secure Document Previews**: Interactive preview button to check documents in-browser.
* **Approve/Reject Pipeline**:
  - **Approvals**: One-click approval that instantly updates statuses, creates audit logs, and pushes notifications.
  - **Rejections**: Rejections strictly require a constructive **20+ character feedback reason** which is stored in the database and immediately dispatched to the student's notification center.

### 🛠️ The Administrator Panel
* **Platform Analytics**: Dynamic dashboard showing platform statistics (aggregate uploads, downloads, bookmarks, active subjects).
* **User Management System**: Search and list all registered accounts. Admins can:
  - **Suspend/Reactivate Users**: Puts a global block on the user's ID, blocking active sessions and login attempts.
  - **Soft-Delete Accounts**: Safe deactivations setting `isActive = false`, anonymizing and obfuscating email credentials (`deactivated-...@notessphere.io`) to preserve system statistics without storing sensitive data.
* **Subject Category Editor**: Create academic subjects with customizable UI color tags, slugs, and descriptions. Includes safety locks to prevent deleting subjects that have existing notes.
* **CSV Data Export**: Generate and download CSV reports of all platform users and system stats with one click.
* **Interactive System Audit Logs**: A complete chronological trace of all critical operations (e.g. bans, role escalations, deletions) specifying actors, actions, metadata, and timestamps.

---

## 📈 Current Project Progress & Verification

NotesSphere has been fully developed, debugged, and polished to be **100% submission-ready**:

### 📊 Test Case Summary
A total of **68 comprehensive test cases** have been mapped and tracked in [TEST_COVERAGE.md](file:///Users/samriddhivipram/Desktop/notessphere-main/TEST_COVERAGE.md):
- ✅ **54 PASS**: Fully implemented and thoroughly verified in both frontend components and server endpoints (including fully working awaited `signToken()` JWT logins, full server-side file validations, audit logs, and pagination APIs).
- ⚠️ **11 PARTIAL**: Features developed and functional, but currently operating on localized development variables (e.g., local storage instead of S3, simulated email logs instead of direct SMTP output, local UI overlays for moderation).
- ❌ **3 NOT IMPLEMENTED**: Future feature stubs (TC_NSP_014: Password reset, TC_NSP_036: Admin comment deletion, TC_NSP_039: Request fulfillment).

### 🛠️ Code Quality & Build Verification
The entire codebase is meticulously formatted and adheres to strict TypeScript configurations:
* **`npm run build`** compiles the entire Next.js application into a production-optimized build 100% cleanly.
* **`npm run lint`** executes with **zero** ESLint warnings or violations.
* **`npx tsc --noEmit`** verifies complete type-safety across all components, APIs, and data structures.

---

## 🛠️ Step-by-Step Installation & Setup

### Prerequisites
* **Node.js**: Version 18.0.0 or higher
* **npm**: Version 9.0.0 or higher

### 1. Clone & Install Dependencies
First, install the platform dependencies:
```bash
npm install
```

### 2. Configure Environment Variables
Create a local environment configuration file:
```bash
cp .env.example .env.local
```
Open `.env.local` and customize the environment configurations:
```env
# Database Connection (SQLite preconfigured)
DATABASE_URL="file:./dev.db"

# Secret Key for JWT Signing (Must be 32+ characters in production)
JWT_SECRET="your-crypto-secure-random-jwt-secret-string-here"

# (Optional) SMTP Email configuration - falls back to terminal logger if omitted
SMTP_HOST="smtp.mailtrap.io"
SMTP_PORT=2525
SMTP_USER="your-smtp-username"
SMTP_PASS="your-smtp-password"
SMTP_FROM="noreply@notessphere.io"
```

### 3. Initialize the Database
Generate the type-safe Prisma client and set up your SQLite database tables:
```bash
# Generate the Prisma Client
npm run db:generate

# Sync database schema tables
npm run db:push
```

### 4. Load Sample Seeds & Demo Accounts
NotesSphere comes with a detailed database seeder containing mock subjects, tags, comments, audit logs, and multi-role demo profiles:
```bash
npm run db:seed
```

### 5. Start Development Server
Launch the local server:
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 🔑 Seeded Demo Accounts

After running `npm run db:seed`, you can immediately log into the platform using these pre-configured user accounts:

| User Role | Email Address | Password | Purpose & Visual Flow |
| :--- | :--- | :--- | :--- |
| **Student** | `samriddhi@student.edu` | `Student@123` | Upload files, browse notes, write comments, rate notes, toggle bookmarks. |
| **Teacher** | `anjali@techno.edu` | `Teacher@123` | View moderation queue, preview files, approve or reject notes with feedback, publish instant slides. |
| **Admin** | `admin@notessphere.io` | `Admin@123` | View interactive dashboard, manage users, configure academic subjects, view raw audit logs. |

---

## 📦 Project Structure

```
├── prisma/
│   ├── dev.db             # Local SQLite database (git-ignored)
│   ├── schema.prisma      # Relational database models and indexing schemas
│   └── seed.ts            # Detailed mock data seeder
├── public/                # Static assets and UI illustrations
├── src/
│   ├── app/               # Next.js 14 App Router directories
│   │   ├── (auth)/        # Authentication UI pages (Login, Register)
│   │   ├── (app)/         # Main platform shells (Browse, Upload, Admin panels, etc.)
│   │   ├── api/           # Complete RESTful Backend Route Handlers
│   │   └── layout.tsx     # Global HTML/Body wrapper and providers
│   ├── components/        # Reusable UI React Components
│   │   ├── layout/        # Responsive Navigation Sidebar & Header shells
│   │   └── shared/        # Reusable Skeleton loaders, modals, and tables
│   ├── lib/               # Utility functions, Prisma clients, and Auth guards
│   ├── store/             # Zustand persistent global stores
│   ├── styles/            # CSS files containing premium color configurations
│   └── types/             # Explicit TypeScript interface bindings
├── TEST_COVERAGE.md       # Full breakdown of all 68 mapped test cases
└── tailwind.config.ts     # Tailwind theme and aesthetic definitions
```

---

## 🐳 Running for Production
To compile and start the production-ready build:
```bash
# Build & optimize the app bundle
npm run build

# Start the node server
npm run start
```
