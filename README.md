# BillSnap

Snap a bill. AI on your own device turns it into a GST-ready expense.

BillSnap reads a photo of a shop bill, restaurant bill or Indian GST invoice and turns it into a structured expense: vendor, GSTIN, items, CGST/SGST/IGST, total and category. It uses **Firebase AI Logic hybrid inference**: Gemini Nano runs inside Chrome on your device, and cloud Gemini takes over only when the device can't.

**Try it:** https://billsnap-31d4e.web.app (Chrome 139+ on a desktop for on-device reading; any browser for Smart mode).

Built for [#BuildHybridAI 2026](https://firebasehybridaihackathon.devpost.com/).

## Why hybrid

Bills carry personal and business details. On-device inference keeps them private, works offline and costs nothing per bill. Cloud fallback keeps the app working on phones and older computers.

| Mode | Firebase AI Logic setting | Where the photo goes |
| --- | --- | --- |
| **Private** | `InferenceMode.ONLY_ON_DEVICE` | Never leaves the browser |
| **Smart** | `InferenceMode.PREFER_ON_DEVICE` | On-device first; Gemini in the cloud only if needed |

Each result shows where it was read (`response.inferenceSource`), and the saved list remembers it.

## How it uses Firebase

- **Firebase AI Logic** (`src/extract.ts`): `getGenerativeModel` with a hybrid `mode`, one JSON schema used as `responseSchema` in the cloud and `responseConstraint` on-device, and `initializeDeviceModel()` with download progress.
- **App Check** with Fraud Defense, formerly reCAPTCHA Enterprise (debug token on localhost), required by AI Logic.
- **Authentication** (anonymous) and **Cloud Firestore** for each person's private expense list; rules in `firestore.rules`.
- **Firebase Hosting** for the live app.

The AI's output isn't trusted blindly: `src/receipt.ts` validates the GSTIN checksum and checks that items, subtotal, taxes and total add up, and the person reviews every field before saving.

## Run it

Needs Node.js 20+ and, for on-device inference, Chrome 139+ on a desktop.

1. Create a Firebase project and, in the console, set up AI Logic (Gemini Developer API), a web app, App Check with Fraud Defense (reCAPTCHA Enterprise), Anonymous sign-in and Firestore.
2. Copy `.env.example` to `.env.local` and fill in your web app's config and site key.
3. `npm install`, then `npm run dev`. Register the App Check debug token printed in the browser console.

Other commands: `npm test`, `npm run typecheck`, `npm run build`, `firebase deploy`.

## Licence

Apache-2.0.
