# BillSnap logbook

Where the project stands, newest entry first. Update at the end of every working session.

## Current status

- **What:** BillSnap, a web app that reads a photo of a bill or GST invoice into a structured expense with Firebase AI Logic hybrid inference (Gemini Nano in Chrome on-device, cloud Gemini fallback), saves confirmed fields to Firestore and shows monthly spend, GST paid and a CSV export.
- **Competition:** #BuildHybridAI 2026 (Google Firebase) on Devpost, Web (Chrome) platform. Prizes: $10k / $7k / $4k overall, $3k Best Web/Chrome App.
- **Deadline:** **Dec 1, 2026, 3:30 AM IST** (Nov 30, 2:00 PM PT). **Our target: submit by the evening of Nov 29 IST.**
- **Stack:** Vite 8, React 19, TypeScript 7, Firebase JS SDK 13.4 (`firebase/ai` with `InferenceMode`, App Check with Fraud Defense (reCAPTCHA Enterprise), anonymous Auth, Firestore), Firebase Hosting.
- **Live:** https://billsnap-31d4e.web.app (Firebase Hosting). Redeploy: `npm run build && firebase deploy --only hosting`.
- **Git:** https://github.com/Udayasaran-kumar/billsnap (private until submission; must be public with the Apache-2.0 licence to submit).
- **Firebase:** project `billsnap-31d4e`: AI Logic on the Gemini Developer API (free), web app with Hosting, App Check with Fraud Defense (Essentials, free), Anonymous Auth, Firestore in asia-south1 with owner-only rules deployed.

## Next up

1. Rerun the on-device test after the prompt change; try real photos of bills (owner's own) in Private mode.
2. Test on-device extraction on the owner's Chrome (157, Prompt API reports "downloadable") with real bills; tune the prompt.
3. Public GitHub repo with an Apache-2.0 licence (required), demo video, Devpost text.

## Submission checklist (from the official rules, read 2026-11-17)

- [ ] AI runs on Firebase AI Logic hybrid inference, imported and called in code
- [ ] App Check configured (debug token allowed in submissions)
- [ ] Public GitHub or GitLab repo with an open-source licence visible in About (Apache preferred), all source and setup steps
- [ ] Working link for judges, free, until judging ends
- [ ] Public YouTube video under 3 minutes, English
- [ ] Text: how Firebase AI Logic is used, features, value proposition
- [ ] No production keys, secrets or personal data in repo, form or instructions

## 2026-11-25 (submission prep)

- **Final checkup:** 9/9 tests and the production build pass; no keys in tracked files or git history; live site returns 200 (unknown paths such as `/.env.local` return the app page, not a file). Repo still private with the Apache-2.0 licence detected.
- **Rules re-read** (official rules page, 2026-11-25): no change from Nov 17. Judging Dec 10–16, winners about Dec 21. Multi-platform is "preferred", not required. Must disclose AI coding tools and say what was built in the period (done in SUBMISSION.md).
- **Wrote:** `SUBMISSION.md` (every Devpost field, judge testing steps) and `VIDEO.md` (2:45 script mapped to the four criteria). UI labels quoted in both were checked against the source.
- **Left:** owner records the video (target Fri Nov 27), repo made public on the owner's go-ahead, gallery stills, submit by the evening of Nov 29 IST.

## 2026-11-22 (deploy)

- **Deployed** to Firebase Hosting: https://billsnap-31d4e.web.app. Checked the production build sets `DEV` false, so the App Check debug-token line never runs.
- **Verified live in the owner's Chrome:** page loads, on-device status "ready", anonymous sign-in (accounts:lookup 200) through Fraud Defense App Check. Forced the cloud path by hiding `LanguageModel` on the page for one test: the restaurant bill read by cloud Gemini in 12.1 s with real App Check, every field correct. Test result discarded.

## 2026-11-22

- **Set up Firebase** (via Claude in Chrome, owner accepted the Gemini API terms): project, AI Logic, web app with Hosting, Anonymous Auth (auto clean-up off), Firestore in Mumbai. Classic reCAPTCHA is deprecated in App Check, so the app uses Fraud Defense (reCAPTCHA Enterprise) with the owner's site key on the free tier; the code uses `ReCaptchaEnterpriseProvider`. `.env.local` filled from `firebase apps:sdkconfig` without printing values. Firestore rules deployed. Local debug token registered by the owner.
- **Tested (Smart mode, cloud fallback while Gemini Nano downloads):** three fictional sample bills in `samples/` (restaurant with CGST/SGST, B2B invoice with IGST and a comma total, fuel receipt with no GST). All fields matched the expected values; the fuel receipt left GSTIN and taxes empty instead of inventing them. Reads took 13.2 s (first), 4.2 s and 3.3 s. Saved to Firestore; dashboard showed spent 4,988.40 and GST 448.40, which match.
- **Fixed:** "1 line items" plural.
- **Note:** the owner pasted the classic reCAPTCHA secret key in chat; it is unused and should be deleted or rotated.
- **Gemini Nano download stalled at 54%** with 25 GB free on a 95%-full disk. After the owner approved deleting Xcode DerivedData and unavailable simulators (free space 25 GB to 52 GB), the download restarted and finished.
- **Tested Private mode (on-device only, Gemini Nano in Chrome 157, 8 GB Mac):** restaurant bill 84.2 s (first run, includes model load), every field right except the GSTIN (read a 1 as I), which the checksum flagged; stationery invoice 29.7 s, every field right; fuel receipt 25.7 s, every field right except the year (2021 instead of 2026), which nothing flagged.
- **Added:** `suggestGstinFix` (position-aware misread correction, accepted only if the checksum passes) with a one-click "Use …" button, verified live; a date check for years in the future or more than a year back, verified live; a prompt line on reading digits and the year. 9/9 unit tests.

## 2026-11-17

- **Registered** for #BuildHybridAI, QNX Global and Reddit Game of the Day (Codegeist and Kiroween by the owner). Chose BillSnap and the Web platform.
- **Read** the Firebase hybrid docs: on-device needs Chrome desktop 139+; `PREFER_ON_DEVICE` / `ONLY_ON_DEVICE`; structured output via `inCloudParams.generationConfig` and `onDeviceParams.promptOptions.responseConstraint`; `response.inferenceSource` is `on_device` or `in_cloud`; `initializeDeviceModel()` must run on a click. Checked the owner's Chrome 157: Prompt API "downloadable" for text and images.
- **Built:** receipt schema and normalisation, GSTIN checksum and amount checks, hybrid extraction with Private (on-device only) and Smart (device first) modes, image re-encoding to JPEG of at most 1024 px, review form, Firestore save with owner-only rules, monthly summary and CSV export (formula-injection safe).
- **Verified:** typecheck and production build pass; 7/7 unit tests. Not yet run against Firebase or Gemini Nano (no project yet).
