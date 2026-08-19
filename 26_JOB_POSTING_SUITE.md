# 26 | Professional Job Posting Suite (Recruitment Node)

## 1. DATA INFRASTRUCTURE (FIRESTORE)
Standardized collection for high-speed career discovery.

- **Collection**: `job_postings/{jobId}`
- **Sub-Collection**: `job_postings/{jobId}/applications/{appId}`

### A. Posting Schema:
```json
{
  "title": "Lead Flutter Architect",
  "scope": "national" | "international",
  "salaryAmount": 4500000,
  "currency": "TZS",
  "expiresAt": Timestamp (TTL Node),
  "requiredDocs": ["cv", "portfolio"],
  "eligibility": {
    "location": "Dar es Salaam",
    "education": "Bachelor Degree"
  }
}
```

## 2. AUTOMATED ELIGIBILITY GUARD
When a user views a job node, the system executes a real-time comparison:
- **Identity Check**: Match `user.city` vs `job.eligibility.location`.
- **Credential Check**: Match `user.profession` vs `job.category`.
- **Signal**: Renders a **Green "Eligible" Pulse** or **Amber "Criteria Mismatch" Alert** to prevent low-fidelity application spam.

## 3. APPLICATION TRANSMISSION PROTOCOL
- **Document Vault**: Resumes and certificates are uploaded to `/jobs/{jobId}/applications/{userId}/` in Firebase Storage.
- **Encryption**: Files are stored with strict private rules. Only the `posterId` and the `applicantId` have read authorization.
- **Status Pulse**: Applicants receive instant FCM notifications when their status shifts: `Pending` -> `Reviewed` -> `Shortlisted`.

## 4. EMPLOYER DASHBOARD (ADMIN NODE)
A specialized UI for the `posterId` to manage talent:
- **Candidate List**: High-density view of applicants sorted by recency.
- **One-Tap Audit**: Open and review PDFs directly in-app with zero local download footprint.
- **Decision Engine**: "Shortlist" or "Reject" buttons trigger immediate automated feedback signals to candidates.

## 5. TTL (TIME TO LIVE) RULES
- **Auto-Archive**: Job nodes are automatically moved to a "Closed" state 1 hour after the `deadline` is reached.
- **Purge Node**: Expired postings are removed from public discovery feeds to maintain a 100% active marketplace.