# BillSnap logbook

Where the project stands, newest entry first. Update at the end of every working session.

## Current status

- **What:** BillSnap, a web app that reads a photo of a bill or GST invoice into a structured expense with Firebase AI Logic hybrid inference (Gemini Nano in Chrome on-device, cloud Gemini fallback), saves confirmed fields to Firestore and shows monthly spend, GST paid and a CSV export.
- **Competition:** #BuildHybridAI 2026 (Google Firebase) on Devpost, Web (Chrome) platform. Prizes: $10k / $7k / $4k overall, $3k Best Web/Chrome App.
- **Deadline:** **Dec 1, 2026, 3:30 AM IST** (Nov 30, 2:00 PM PT). **Our target: submit by the evening of Nov 29 IST.**
- **Stack:** Vite 8, React 19, TypeScript 7, Firebase JS SDK 13.4 (`firebase/ai` with `InferenceMode`, App Check with Fraud Defense (reCAPTCHA Enterprise), anonymous Auth, Firestore), Firebase Hosting.
- **Git:** not initialised yet.

## Next up

1. Owner: create the Firebase project (AI Logic with the Gemini Developer API, web app, App Check reCAPTCHA Enterprise key, Anonymous Auth, Firestore), add `.env.local`, run `firebase login`.
2. Test on-device extraction on the owner's Chrome (157, Prompt API reports "downloadable") with real bills; tune the prompt.
3. Deploy to Firebase Hosting; deploy Firestore rules.
4. Public GitHub repo with an Apache-2.0 licence (required), demo video, Devpost text.

## Submission checklist (from the official rules, read 2026-11-17)

- [ ] AI runs on Firebase AI Logic hybrid inference, imported and called in code
- [ ] App Check configured (debug token allowed in submissions)
- [ ] Public GitHub or GitLab repo with an open-source licence visible in About (Apache preferred), all source and setup steps
- [ ] Working link for judges, free, until judging ends
- [ ] Public YouTube video under 3 minutes, English
- [ ] Text: how Firebase AI Logic is used, features, value proposition
- [ ] No production keys, secrets or personal data in repo, form or instructions

## 2026-11-17

- **Registered** for #BuildHybridAI, QNX Global and Reddit Game of the Day (Codegeist and Kiroween by the owner). Chose BillSnap and the Web platform.
- **Read** the Firebase hybrid docs: on-device needs Chrome desktop 139+; `PREFER_ON_DEVICE` / `ONLY_ON_DEVICE`; structured output via `inCloudParams.generationConfig` and `onDeviceParams.promptOptions.responseConstraint`; `response.inferenceSource` is `on_device` or `in_cloud`; `initializeDeviceModel()` must run on a click. Checked the owner's Chrome 157: Prompt API "downloadable" for text and images.
- **Built:** receipt schema and normalisation, GSTIN checksum and amount checks, hybrid extraction with Private (on-device only) and Smart (device first) modes, image re-encoding to JPEG of at most 1024 px, review form, Firestore save with owner-only rules, monthly summary and CSV export (formula-injection safe).
- **Verified:** typecheck and production build pass; 7/7 unit tests. Not yet run against Firebase or Gemini Nano (no project yet).
