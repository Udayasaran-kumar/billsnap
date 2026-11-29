# Devpost submission: BillSnap

Copy each block into the matching Devpost field. Lines marked **YOU** need your action.

Deadline: **Nov 30, 2026, 2:00 PM PT (Dec 1, 3:30 AM IST)**. Our target: **submit by the evening of Nov 29 IST**. You can keep editing after submitting, until the deadline; commits pushed after the deadline are not judged.

Form: https://firebasehybridaihackathon.devpost.com/ → "Enter a submission".

---

## 1. Project overview

**Project name**

```
BillSnap
```

**Elevator pitch** (200 max, this is 184)

```
Snap a bill and Gemini Nano on your own device turns it into a GST-ready expense. Private by default, no cost per bill, checked by plain code, with cloud Gemini only when you allow it.
```

---

## 2. Platform

```
Web (Chrome)
```

---

## 3. About the project (Markdown)

```markdown
## Inspiration
In India almost every purchase comes with a paper bill: the restaurant, the stationery shop, the petrol pump. Freelancers and small-business owners need those bills to track spending and to claim GST input credit, but typing each one into a spreadsheet is slow, and uploading photos of business bills to a server is a privacy and cost problem. We wanted an app where the AI comes to the bill, on your own device, and the cloud is only a fallback you control.

## What it does
BillSnap turns a photo of a bill or GST invoice into a checked, structured expense.

1. **Snap or upload** a bill photo.
2. **Gemini Nano reads it inside Chrome**: vendor, GSTIN, date, line items, CGST/SGST/IGST, total, payment method and category, as structured JSON.
3. **BillSnap checks the AI's work** with plain code. It validates the GSTIN checksum and checks that items, subtotal, taxes and total add up and that the date is sensible. When the model misreads one GSTIN character (a `1` read as `I`), BillSnap finds the only checksum-valid correction and offers it as a one-click fix.
4. **You confirm** every field, then save it to your private list.
5. **The dashboard** shows monthly spend, GST paid (your input credit), spend by category and where each bill was read, and exports a CSV for your accountant.

**Two modes, one switch:**

| Mode | Firebase AI Logic | Where the photo goes |
|---|---|---|
| **Private** | `InferenceMode.ONLY_ON_DEVICE` | Never leaves the device |
| **Smart** | `InferenceMode.PREFER_ON_DEVICE` | On-device first; cloud Gemini only if the device can't |

Every result says where it was read, **"Read on your device in 23.2s. The photo never left this browser."** or **"Read by Gemini in the cloud…"**, from `response.inferenceSource`, and the saved list remembers it. Photos are never stored, only the fields you confirm.

## How we built it
- **Firebase AI Logic hybrid inference** (`firebase/ai`, SDK 13.4) is the only AI path. `getGenerativeModel` gets a hybrid `mode`, `inCloudParams` (Gemini 3.5 Flash-Lite) and `onDeviceParams` (Gemini Nano with image input).
- **One JSON schema, both worlds.** The same receipt schema is passed as `responseSchema` in the cloud and as `responseConstraint` on-device, so both models return the same shape and the rest of the app doesn't care where a bill was read.
- **On-device model setup in the UI.** `initializeDeviceModel()` runs on a click with a progress bar, and the app shows whether Gemini Nano is ready, downloadable or unavailable.
- **Images are re-encoded** to a JPEG of at most 1024 px before inference. That keeps the on-device prompt within Gemini Nano's limits and speeds up cloud calls.
- **App Check with Fraud Defense (reCAPTCHA Enterprise)** protects the AI endpoint in production; localhost uses a debug token.
- **Anonymous Firebase Authentication + Cloud Firestore** give each person a private expense list, with security rules that allow only the owner to read, create and delete, and that validate field types.
- **Firebase Hosting** serves the live app. React 19, TypeScript and Vite on the front end.
- **Deterministic checks around a probabilistic model.** GSTIN checksum (mod 36), a position-aware misread fixer that accepts a fix only if exactly one candidate passes the checksum, tax and total arithmetic, and date sanity checks, all unit tested.

## Challenges we ran into
- **Small on-device models misread things.** Across our on-device test runs Gemini Nano read a `1` as `I` in one GSTIN and dropped the last character of another, read 2026 as 2021 once, missed a date on a fuel receipt, and took the price per litre as the subtotal. Instead of hiding that, we catch it: the GSTIN checksum flags the bad number (and offers a one-click fix when exactly one correction passes), the arithmetic check shows that subtotal plus tax doesn't match the total, and the date check asks you to add or confirm the date.
- **Keeping both models' output identical** needed one schema used as both cloud `responseSchema` and on-device `responseConstraint`.
- **First-run cost.** Gemini Nano is a one-time download, and the first read after loading is slower. The UI explains this and shows progress, and Smart mode keeps the app useful meanwhile.
- **App Check moved to Fraud Defense** during the hackathon, so we set up reCAPTCHA Enterprise keys instead of classic reCAPTCHA.

## Accomplishments that we're proud of
- In Private mode the bill photo never leaves the laptop, and the app still extracts a full GST invoice, including the line items and the tax split.
- On our test invoices, on-device reads took about 23 to 30 seconds after warm-up on an 8 GB laptop, with no network and no cost per bill. Cloud reads took 3 to 13 seconds.
- Every misread we saw in a GSTIN, an amount or a date was flagged by plain-code checks before saving. (One vendor-name slip, "SpIce" for "Spice", has no checksum, which is why every field is shown for review.)

## What we learned
- Hybrid isn't only a fallback switch; it's a product decision. Letting people choose Private or Smart, and showing where each bill was read, builds trust.
- Small local models become much more useful when you constrain their output with a schema and verify it with domain rules.

## What's next for BillSnap
- A Chrome extension that reads invoice PDFs and images straight from email.
- An Android version with Gemini Nano through Firebase AI Logic, sharing the same schema.
- GSTR-2B reconciliation: match saved bills against the GST portal's supplier data.
- Remote Config to tune the prompt and model without a redeploy.

## Try it
**https://billsnap-31d4e.web.app** in Chrome 139 or later on a desktop (for on-device reading), or any browser in Smart mode. Sample bills are in the repo's `samples/` folder.
```

**Built with** (one tag each)

```
firebase-ai-logic, gemini-nano, gemini, chrome-built-in-ai, firebase-app-check, recaptcha-enterprise, firebase-authentication, cloud-firestore, firebase-hosting, react, typescript, vite
```

**"Try it out" links**

```
https://billsnap-31d4e.web.app
https://github.com/Udayasaran-kumar/billsnap
```

**Video demo link:** **YOU:** the YouTube link (Public), once uploaded. See VIDEO.md.

**Image gallery** (upload in this order from `submission-images/`, captured 2026-11-28 on the live site, all reads on-device in Chrome):

1. `1-private-mode-ready.jpg`: "Gemini Nano is ready: in Private mode the bill never leaves the device."
2. `2-read-on-device-23s.jpg`: "A restaurant bill read on-device in 23 seconds: vendor, GSTIN, date, CGST/SGST and total."
3. `3-gstin-checksum-catches-misread.jpg`: "Gemini Nano dropped a GSTIN character; BillSnap's checksum caught it before saving."
4. `4-totals-and-date-checks.jpg`: "Plain-code checks catch a wrong subtotal and a missing date on a fuel receipt."
5. `5-gst-dashboard.jpg`: "Monthly spend, GST paid and categories, each bill labelled with where it was read."
6. `6-cloud-fallback-5s.jpg`: "Smart mode on a device without Gemini Nano: the same invoice read by cloud Gemini in 5 seconds, through the same Firebase AI Logic call and schema."

---

## 4. Additional questions on the form

**Code repository URL**

```
https://github.com/Udayasaran-kumar/billsnap
```

**Hosted project URL**

```
https://billsnap-31d4e.web.app
```

**How you used Firebase AI Logic** (if a separate field asks)

```
All of BillSnap's AI runs through Firebase AI Logic hybrid inference (src/extract.ts). We create the model with getGenerativeModel(ai, { mode, inCloudParams, onDeviceParams }), using InferenceMode.ONLY_ON_DEVICE for Private mode and InferenceMode.PREFER_ON_DEVICE for Smart mode. The bill photo goes in as an inline image part with a text prompt. One receipt JSON schema is passed as responseSchema for cloud Gemini and as responseConstraint for Gemini Nano, so both return the same structured output. initializeDeviceModel() downloads Gemini Nano from a button with progress, and response.inferenceSource tells the user, and the saved record, whether the bill was read on-device or in the cloud. App Check (Fraud Defense / reCAPTCHA Enterprise) protects the calls; anonymous Auth and Firestore store the confirmed fields.
```

**Was this built during the submission period / existing project?**

```
New project, started on November 17, 2026, during the submission period. All code was written for this hackathon with an AI coding assistant (Claude Code). No pre-existing code was used besides open-source libraries (Firebase JS SDK, React, Vite, TypeScript).
```

**Testing instructions for judges**

```
1. Open https://billsnap-31d4e.web.app in Chrome 139+ on a desktop (Windows, macOS or Linux with enough memory for Gemini Nano). No login: you get a private anonymous account.
2. On-device: if the card offers "Download on-device AI", click it (one time; Chrome downloads Gemini Nano). When it shows "On-device ready", choose Private mode.
3. Upload a bill photo. Sample bills: https://github.com/Udayasaran-kumar/billsnap/tree/main/samples (bill-restaurant.png, bill-stationery.png, bill-fuel.png). The first on-device read after loading can take about a minute; later ones take about 30 seconds.
4. The result says "Read on your device in …s. The photo never left this browser." Check the fields and any warnings (try the GSTIN fix button if it appears), then click Save expense.
5. Cloud fallback: open the same link in a browser without Gemini Nano (Safari, a phone, or Chrome without the model) and choose Smart mode. The bill is read by cloud Gemini in a few seconds and the result says "Read by Gemini in the cloud".
6. The dashboard shows the month's spend, GST paid and categories; "Export … as CSV" downloads the list.
```

**Third-party components and licences**

```
Firebase JS SDK (Apache-2.0), React and React DOM (MIT), Vite (MIT), TypeScript (Apache-2.0). Sample bills are fictional and were made for this project.
```

---

## Before you press Submit

- [x] GitHub repo public with the Apache-2.0 licence in About (done Nov 28)
- [ ] Video uploaded to YouTube as **Public**, link pasted, checked in a logged-out window
- [ ] Gallery images uploaded with captions
- [ ] Platform "Web (Chrome)" selected
- [ ] Live link opens in an incognito window
- [ ] Submit by the evening of Nov 29 IST; edits are still allowed until the deadline
- [ ] After judging (Dec 16): remove the localhost App Check debug token, and rotate the reCAPTCHA secret that was pasted in chat
