# Velkan Threads — Starter Website

This repository is a starter static website for **Velkan Threads** with a simple admin panel skeleton that uses Firebase Authentication and Firestore.

## What's included
- `index.html` — landing page
- `shop.html` — product listing page (reads Firestore `products` collection)
- `admin.html` — multi-admin sign-in/register + product add/delete UI
- `style.css`, `script.js`
- `images/` — empty folder (drop product images here)
- `README.md`

## Setup (quick)
1. Create a Firebase project at https://console.firebase.google.com
2. Enable **Email/Password** sign-in under **Authentication**.
3. Enable **Firestore** (start in test mode while developing).
4. Copy your project's `firebaseConfig` into `script.js` (replace REPLACE_ME values).
5. Deploy to GitHub + Vercel: ensure `index.html` is at repo root.

## Notes
- Images referenced by products should be placed in `images/` (static hosting). You can later integrate Firebase Storage for uploads.
- This is a starter kit — adjust styles, security rules, and Firestore rules before production.
