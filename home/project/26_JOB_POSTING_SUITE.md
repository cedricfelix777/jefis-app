# 26 | Professional Job Posting Suite (Recruitment Node)

## 1. DATA INFRASTRUCTURE
- **Collection**: `job_postings/{jobId}`.
- **TTL**: Auto-archive 72 hours after deadline; remove from public discovery feeds.
- **Scope**: 'National' (Default) | 'International' (Global visibility).

## 2. ELIGIBILITY GUARD (AUTOMATED)
- **Logic**: Matches `user.profession` and `user.city` against `job.eligibility` criteria.
- **UI Signals**: 
  - **Green Badge**: "Eligible for Node" (100% Match).
  - **Amber Badge**: "Minor Discrepancy" (e.g., location mismatch).
  - **Red Badge**: "Protocol Mismatch" (User lacks required credentials).

## 3. APPLICATION NODE
- **Workflow**: 1-tap application using pre-saved Identity coordinates.
- **Upload**: Encrypted PDF document vault in Storage (`/jobs/{id}/apps/{uid}`).
- **Sync**: Real-time notification to employer via FCM upon new talent pulse.

## 4. APPLICANT DASHBOARD (POSTER VIEW)
- **UI**: 3-Tab View: [ New Candidates | Shortlisted | Declined ].
- **Features**: 1-tap "Contact via Jefis" message bridge. Professional PDF previewer with 48px rounded corners.