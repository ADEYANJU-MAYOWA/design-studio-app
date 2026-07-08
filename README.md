# Design Studio — Shoes & Fashion App
_App made by Mayowa E. Adeyanju — 08117701721_

A multi-user web app for shoe makers and fashion designers to generate shoe/clothing
designs from a chosen 1–3 color palette. Built to run at **$0 cost** using
Firebase's free Spark plan (Auth + Firestore) and Netlify's free hosting tier.

## What's inside
- **Sign up / Sign in** — Firebase Authentication (email + password), with a role
  picker (Shoe Maker / Fashion Designer).
- **Catalogue page** — animated illustrated lookbook (fade-in, wobble, pop-up)
  of figures in different poses wearing multicolor and black-and-white outfits
  and footwear.
- **Design Studio page** — pick 1–3 palette colors, pick footwear or clothing,
  pick the exact subtype (e.g. "Flare skirt (short)", "Wedge slippers (high)"),
  pick a material, click **Design**, and get 2 downloadable PNG design
  variants in a popup.
- **My Designs page** — every design a user generates is saved (as its
  selections, not an image file) to Firestore, and listed here newest-first.
  Click any past entry to instantly regenerate and re-download its 2 PNGs.
- Every page shows the credit footer and auto-refreshes on logout.
- **Works on web and mobile** — it's a Progressive Web App (PWA): fully
  responsive down to small phone screens, and installable to a phone or
  desktop home screen with its own icon, at no extra cost (see "Mobile /
  install support" below).

## Mobile / install support (PWA)
This app is one responsive website that works in any browser — desktop or
mobile — and can also be **installed** like a native app, for free:

- **Android (Chrome):** visit the site → tap the **⋮** menu → **"Install app"**
  (or Chrome may show an install banner automatically).
- **iPhone/iPad (Safari):** visit the site → tap the **Share** icon → **"Add to
  Home Screen"**.
- **Desktop (Chrome/Edge):** visit the site → click the **install icon** (⊕) in
  the address bar.

Once installed, it opens full-screen with its own app icon and name — no App
Store, no $99/year Apple developer fee, no separate mobile codebase. This is
powered by `public/manifest.webmanifest` (app name/icons/colors) and
`public/sw.js` (a minimal service worker required by browsers before they'll
allow "install"). Both only take effect on the **built/deployed** site
(`npm run build` / your live Netlify URL) — they're intentionally skipped
during `npm run dev` so they don't interfere with local development.

If you ever want a true native app (App Store / Google Play listing, push
notifications, camera access, etc.) that's a separate project built with
something like React Native or Flutter, and does carry developer account
fees — the PWA above is the free, no-separate-codebase way to reach both
platforms from this same project.

### One-time step for "My Designs"
The history page queries Firestore by `userId` **and** sorts by `createdAt`,
which needs a composite index (Firestore requires this once per query shape,
still free). The very first time you open **My Designs**, if it shows a
"couldn't load your history" message, open the browser console — Firestore's
error includes a direct link that creates the required index with one click.
After that it will never ask again.

## Why designs are SVG-generated, not "AI images"
Real AI image generation (DALL·E, Stable Diffusion, etc.) is billed per image —
that conflicts with the "no cost" requirement. Instead this app includes a
**procedural design engine** (`src/utils/designGenerator.js`) that draws a real
silhouette for the exact subtype selected, colors it using your chosen palette
in two different arrangements, and textures it to match the chosen material
(leather sheen, suede grain, ankara print, lace, denim weave, etc). It's 100%
free, runs entirely in the browser, and produces genuinely different outputs
per selection.

If you later want photorealistic renders, you can swap `generateDesigns()` for
a call to a paid image API (see the "Upgrading to AI image generation" section
below) — everything else in the app stays the same.

## 1. Firebase setup (free)
1. Go to https://console.firebase.google.com → **Add project** (free Spark plan).
2. **Build → Authentication → Get started → Sign-in method → Email/Password → Enable.**
3. **Build → Firestore Database → Create database** (start in production mode).
4. In Firestore → **Rules**, paste:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
       }
       match /designs/{designId} {
         allow read, write: if request.auth != null;
       }
     }
   }
   ```
5. Project settings → **Your apps → Add app → Web**. Copy the config values.
6. Copy `.env.example` to `.env` and fill in the values:
   ```
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```

## 2. Run locally
```bash
npm install
npm run dev
```
Visit the local URL Vite prints (usually http://localhost:5173).

## 3. Deploy to Netlify (free)
**Option A — via Git (recommended):**
1. Push this project to a GitHub repo.
2. On https://app.netlify.com → **Add new site → Import an existing project** → pick the repo.
3. Build command: `npm run build`, publish directory: `dist` (already set in `netlify.toml`).
4. In Netlify → **Site settings → Environment variables**, add the same six
   `VITE_FIREBASE_*` variables from your `.env`.
5. Deploy. Netlify's free tier covers this comfortably (100GB bandwidth/month).

**Option B — drag and drop:**
1. Run `npm run build` locally (make sure `.env` is filled in first).
2. Drag the generated `dist` folder onto https://app.netlify.com/drop.

## 4. Notes on "multi-user" and "auto refresh after logout"
- Every signed-up user gets their own Firebase Auth account and a `users/{uid}`
  Firestore profile (name, email, role). Any number of shoe makers and fashion
  designers can use the same deployed app simultaneously.
- Generated designs are logged to a `designs` collection per user (for your
  own future "my past designs" feature if you want to add one).
- Logging out calls Firebase `signOut()` and then forces
  `window.location.assign()` + `reload()`, so the entire app state is wiped
  and freshly reloaded for the next person who signs in on that device —
  satisfying the "refreshes automatically after every logout" requirement.

## Project structure
```
src/
  firebase.js              Firebase init (auth + Firestore)
  context/AuthContext.jsx  Sign up / sign in / logout + profile state
  components/              Header, Footer (credit line), route guard
  pages/
    SignUp.jsx
    SignIn.jsx
    Catalogue.jsx           Animated lookbook
    DesignStudio.jsx        Core feature: palette + selectors + generator
  utils/
    taxonomy.js             Full category/subtype/material lists
    designGenerator.js      SVG silhouette + color + material engine
```

## Upgrading to AI image generation later (optional, not free)
If you eventually want photorealistic AI-rendered designs instead of the SVG
engine, replace the body of `generateDesigns()` in `designGenerator.js` with a
call to an image API (e.g. Anthropic/OpenAI/Stability), sending the selected
colors, subtype, and material as a text prompt, and returning the returned
image URLs instead of SVG strings. That will introduce a per-image cost from
that provider.
