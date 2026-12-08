# Before release (App Store and Google Play)

Things that must be done before the game is packaged for the stores. Written down now so they are not forgotten.

## Must do before packaging
- **Remove the test shop.** In `js/purchases.js` set `TEST_STORE = false` (the Shop's Test tab gives free cash, pearls,
  chests, items and skills). With it false the tab only shows with `?dev` in the address, which the store app never has.
- **Connect real purchases.** The Pearls tab already sells pearl packs (`PRODUCTS` in `js/purchases.js`: 1,000 for $0.99,
  5,000 for $2.99), but today a stand-in answers that never takes money. The packaged app must register the native store
  bridge (`window.__nativeStore`: StoreKit on iOS, Google Play Billing on Android, e.g. through RevenueCat), create the
  same product ids in App Store Connect and the Play Console, and set the real prices there.
- **Rewarded ads**, if used: the same bridge (AdMob) answers `adReady` / `showAd`.

## The app wrapper (set up in 9.14.1; docs/PLAN_GPU_LIGHT.md part two)
The store apps are this same web game inside Capacitor (app/). On iPhone the shell runs the same Safari engine and
WebGL, so whatever runs on the githack link runs the same in the app. Nothing about how the game is tested changes.
- **What is in the repository:** app/package.json (Capacitor 9.1.1: core, CLI, iOS, Android), app/capacitor.config.json
  (app id `com.hatchetfish.deepsea`, name Hatchetfish, dark background, no scrolling; change the id before the first
  upload if you want another), app/ios and app/android (the native projects, landscape only, iPhone status bar hidden,
  full screen). tools/app/build_www.sh copies the game (index.html, manifest, css, js, assets) into app/www; app/www,
  node_modules and the projects' own copies of the game are rebuilt every time and never committed.
- **To build** (needs Node 24 or newer):
  1. `cd app && npm install`
  2. `npm run ios` (copies the game, syncs, opens Xcode; needs a Mac with Xcode and an Apple developer account: set the
     team under Signing, then run on a phone or Archive for TestFlight), or `npm run android` (opens Android Studio;
     needs the Android SDK).
  3. After any change to the game: `npm run sync`, then build again.
- **Icons**: the game's own (assets/app/icon-1024.png for iOS; the Android sizes, round and adaptive from it and
  icon-maskable.png, on the game's dark ground). **Not yet done, for release:** the launch screen (Capacitor's default
  still), the native store bridge for purchases (above), and the app is about 80 MB of game files (most of it
  assets/; worth a look at unused pictures before upload).
- The Capacitor tools refuse Node older than 24. Where only an older Node is installed:
  `npx -y -p node@24 -- node node_modules/@capacitor/cli/bin/capacitor sync`.
- The iOS project's link to the Capacitor library (app/ios/App/CapApp-SPM/symlinks/) is made by `sync` and never
  committed: it points into node_modules, so on GitHub it was a broken link and stopped the Pages build (fixed 8
  December). Run `npm install` and `sync` in app/ before opening the iOS project. `.nojekyll` at the root makes Pages
  serve the files as they are.

## Before or after release
- **New redeem codes.** `js/codes.js` holds the codes. Today only WELCOME (10 pearls) is there, as a test. Before (or after)
  release: think up the real codes and what they give. Codes written in the game's code can be read by anyone who unpacks
  the app, and adding one needs an app update; for codes given out over time (events, creators, support), move them to a
  small server the game asks (see "Codes on a server" below).

## Codes on a server (later)
The game would send the typed code to a small web service, which checks it against its list (and how many times it has
been used, by whom) and answers with the reward. Options: a serverless function (Cloudflare Workers, Firebase Functions,
Supabase Edge Functions) on a free or very cheap plan. Apple and Google do not host this; their own "offer codes" only
cover in-app purchases and subscriptions, not free game codes.
