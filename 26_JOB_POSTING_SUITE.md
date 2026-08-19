# 26 | Professional Job Posting Suite (Recruitment Node)

## 1. DATA INFRASTRUCTURE
- **Path**: `job_postings/{jobId}`.
- **TTL**: Auto-archive 1 hour after deadline; remove from feeds.

## 2. ELIGIBILITY GUARD
- **Logic**: Match `user.profession` vs `job.category`. Render Green/Amber signal.

## 3. APPLICANT DASHBOARD
- Poster-only view to review encrypted PDFs and shortlist talent.