# Demo video: BillSnap

**Rules:** under 3 minutes (only the first 3:00 is judged), public on YouTube, in English, showing the app running in Chrome. No copyrighted music or third-party logos. **Target length: 2:40–2:50.**

Devpost's advice that this follows: get the app on screen by 0:10, say what it is and who it's for within 30 seconds, use real-looking data, and check the link in a logged-out window.

**Upload by Friday Nov 27 IST.** YouTube processing can take hours.

## Before recording

- Chrome, window about 1440x900, zoom 100%, bookmarks bar hidden, no other tabs showing.
- Open https://billsnap-31d4e.web.app and check that the card says **On-device ready**.
- **Warm up Gemini Nano:** read one sample bill in Private mode, then delete it. The first read after loading takes about 80 seconds, later ones about 30. Cut the waiting in editing, but keep the on-screen time counter visible so it stays honest.
- Have the three sample PNGs from `samples/` ready in Finder. Optionally use a real bill photo with personal details covered.
- Turn on Do Not Disturb. Record with QuickTime (File → New Screen Recording) and the built-in mic, or a headset mic for clearer voice.
- **Cloud shot:** open the live site in **Safari** (it has no Gemini Nano) and choose Smart mode. The result line then says "Read by Gemini in the cloud". Devpost's Nov 27 email asks to make the on-device/cloud handoff easy to see, so keep that line on screen for 2 seconds.
- **Your Chrome already has 3 saved bills** (₹4,988.40 spent, ₹448.40 GST, all read on-device on Nov 28), so the dashboard shot is ready. Delete one first if you want to show saving it live.

## Script (say it naturally; times are targets)

| Time | On screen | Say |
|---|---|---|
| 0:00–0:12 | BillSnap home, drag in the restaurant bill | "This is BillSnap. You snap a bill, and AI running on your own laptop turns it into a GST-ready expense." |
| 0:12–0:30 | Pan across the bill photo | "In India nearly every purchase comes with a paper bill. Freelancers and small businesses need them for expenses and to claim GST credit. Typing them in is slow, and uploading business bills to a server isn't great for privacy." |
| 0:30–0:45 | The On-device AI card: Private / Smart | "BillSnap uses Firebase AI Logic hybrid inference. In Private mode, Gemini Nano runs inside Chrome and the photo never leaves this device. In Smart mode it tries the device first and falls back to Gemini in the cloud." |
| 0:45–1:15 | Private mode → Read this bill → (cut the wait) → result | "I'll read this restaurant bill in Private mode. … It's read on the device: 'The photo never left this browser.' Vendor, date, line items, CGST and SGST, and the total, all as structured JSON." |
| 1:15–1:40 | The GSTIN warning and the **Use …** button | "Small on-device models sometimes misread a character. Here it read a 1 as an I in the GSTIN. BillSnap doesn't trust the AI blindly: it checks the GSTIN checksum, finds the only valid correction, and fixes it in one click. It also checks that the taxes and total add up." |
| 1:40–1:50 | Click **Save expense** | "I confirm every field, and only those fields are saved, to a list only I can see. The photo itself is never stored." |
| 1:50–2:10 | Second browser, Smart mode, stationery invoice → result in a few seconds | "On a device that can't run Gemini Nano, like this one, Smart mode falls back to Gemini in the cloud through the same Firebase AI Logic call and the same JSON schema. The app says where every bill was read." |
| 2:10–2:30 | Dashboard: month total, GST paid, categories, source labels, **Export as CSV** | "The dashboard shows what I spent this month, the GST I paid, which I can claim back, and spend by category. One click exports a CSV for my accountant." |
| 2:30–2:48 | README "How it uses Firebase", or `src/extract.ts` briefly | "Under the hood: Firebase AI Logic with ONLY_ON_DEVICE and PREFER_ON_DEVICE modes, one schema for both models, App Check with reCAPTCHA Enterprise, anonymous Auth and Firestore, on Firebase Hosting. BillSnap: private by default, cloud when you want it." |

If a section runs long, shorten 2:30–2:48 first, never the on-device read or the GSTIN fix.

## After recording

1. Trim the start and end, and cut the on-device wait (keep the "Read on your device in …s" line readable).
2. Check that the length is under 3:00 and that the voice is clear.
3. Upload to YouTube: title **"BillSnap: private bill reading with on-device Gemini Nano (Firebase AI Logic) #BuildHybridAI"**, visibility **Public**, not "made for kids". Add English captions (YouTube's auto captions are fine after a quick check).
4. Open the link in an incognito window, then paste it into Devpost.
5. Take 6–8 stills (3:2) from the video for the gallery: home with the mode switch, the on-device result, the GSTIN fix, the cloud result, the dashboard, and the code or architecture.
