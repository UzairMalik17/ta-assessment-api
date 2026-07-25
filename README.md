# Recruitment Assessment Portal API

A production-grade, enterprise-ready **NestJS & PostgreSQL** RESTful API engineered to manage tech candidate recruitment assessments, automated submissions, and recruiter evaluations.

---

## 🏗 System Architecture & Key Features

- **Role-Based Access Control (RBAC):** Distinct authentication flows via Custom NestJS Guards (`CandidateGuard` for candidate tokens, `RecruiterGuard` for JWT Bearer tokens).
- **Automated Audit Logging:** Every candidate submission and recruiter review transaction automatically records an immutable entry in the `audit_logs` table via TypeORM database transactions.
- **Database Transactions:** Atomic execution for candidate submissions and evaluations to guarantee data integrity.
- **Interactive OpenAPI Specs:** Swagger UI integration for live endpoint testing and contract verification.
- **Input Validation & Sanitization:** Global Pipes utilizing `class-validator` and `class-transformer` to defend against malicious input, SSRF, and path traversal vulnerabilities.
- **Database Migrations & Seeding:** CLI-driven migration workflows with an isolated seeding script to populate instant test datasets.

---

## 🛠 Tech Stack

- **Framework:** [NestJS](https://nestjs.com/) (Node.js)
- **Language:** TypeScript
- **Database:** PostgreSQL
- **ORM:** TypeORM
- **Authentication:** `@nestjs/jwt` (Custom Header Token & Bearer Tokens)
- **Documentation:** Swagger UI (`@nestjs/swagger`)
- **Validation:** `class-validator` & `class-transformer`

---

## 🚦 Getting Started

### Prerequisites

- **Node.js**: `v18.x` or higher
- **npm**: `v9.x` or higher
- **PostgreSQL**: Running instance on local machine or Docker

---

### 1. Installation

Clone the repository and install all dependencies:

```bash
npm install
```

Step 2: Create PostgreSQL Database
Create a new PostgreSQL database using pgAdmin, DBeaver, psql, or your preferred database management tool.

Step 3: Configure Environment Variables
Create a new file named .env in the root directory, copy and paste the contents from .env.example into it, and fill in the values for all environment variables.

Step 4: Build the Project
Compile the TypeScript source code into the dist folder:

Bash
npm run build
Step 5: Run Database Migrations
Run TypeORM migrations to set up the database schema and tables:

Bash
npm run typeorm migration:run -- -d dist/database/data-source.js
Step 6: Seed the Database
Populate the database with initial test data:

Bash
npx ts-node src/database/seeds/seed.ts
Step 7: Start the Server
Launch the NestJS application in development mode:

Bash
npm run start:dev
📖 API Documentation & Swagger
Access the interactive OpenAPI/Swagger documentation at:

http://localhost:3000/api/docs
🔑 Demo Seed Credentials
Recruiter Accounts
Use these credentials to authenticate recruiter routes (Bearer <TOKEN>):

Recruiter 1: sarah.jenkins@techfirm.com | Password: password123

Recruiter 2: alex.rivera@techfirm.com | Password: password123

🧪 Testing API Endpoints

1. Candidate Flow (x-candidate-token)
   Pass a signed JWT containing the candidate ID in the x-candidate-token header.

Get Assigned Brief: GET /api/candidate/brief

Submit Assessment Solution: POST /api/submission

JSON
{
"link": "[https://github.com/example/node-react-assessment](https://github.com/example/node-react-assessment)",
"fileName": "submission_v1.zip",
"timeTaken": "450",
"notes": "Implemented additional Redis caching layer.",
"challenges": "Handling token refreshment concurrently."
} 2. Recruiter Flow (Bearer <JWT>)
Pass standard HTTP Bearer authorization headers (Authorization: Bearer <TOKEN>).

Filter & List Submissions: GET /api/submission?page=1&limit=10&status=PENDING

Review Candidate Submission: PATCH /api/submission/:id

JSON
{
"status": "APPROVED",
"score": 95,
"reviewNote": "Exceptional code structure and clear database schema.",
"decision": "ACCEPTED"
}
🔐 Security & Validation Features
URL & Protocol Restrictions: Restricts submission links strictly to HTTP and HTTPS protocols.

Path Traversal Protection: Validates file names to prevent directory traversal sequences (..).

Database Integrity: Wraps submission creations and recruiter evaluations inside atomic TypeORM transactions along with audit logging.

Strict Payload Parsing: Rejects extra or non-whitelisted request body parameters globally via NestJS ValidationPipe.

Architectural Decisions & Trade-Offs

1. Dual Authentication Contexts (Candidate vs. Recruiter)
   Decision: Used two separate NestJS authentication strategies and guards (CandidateGuard checking x-candidate-token vs. RecruiterGuard validating Authorization: Bearer <token>).

Trade-Off: Adds a slight layer of complexity in guard management compared to a single unified auth middleware. However, it completely separates public candidate access from internal recruiter privileges and prevents privilege escalation attacks.

2. Transactional Audit Logging via ORM Hooks / QueryRunners
   Decision: Executed submission creation and audit record insertion within an explicit TypeORM QueryRunner transaction block rather than asynchronous background logging.

Trade-Off: Introduces a minor latency overhead on write operations (~2-5ms). The upside is guaranteed transactional consistency—if audit logging fails, the submission or evaluation rolls back, maintaining strict compliance data integrity.

3. TypeORM vs. Prisma / Raw QueryBuilder
   Decision: Selected TypeORM for native integration with NestJS dependency injection patterns and robust CLI migration capabilities.

Trade-Off: TypeORM query builder syntax can be verbose for complex multi-join dynamic filtering (e.g., matching candidates, cities, and scores simultaneously). We mitigated this by encapsulating filter builder logic within dedicated repository abstractions.

📌 Project Assumptions
Token Provisioning: Candidates receive a pre-generated, time-bounded JWT containing their candidate ID in their assessment invitation email (represented by x-candidate-token).

Single Active Submission: Each candidate is assigned a single assessment brief per recruitment cycle, and once submitted, re-submitting the same brief is blocked unless reset by a recruiter.

File Storage: File references (fileName) are assumed to point to pre-uploaded storage artifacts (e.g., AWS S3 pre-signed URLs or local upload metadata) validated for path-traversal safety at the API boundary.
