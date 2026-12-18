# AnnaVerse

A personal app for my 2027 arc. It covers daily floor and ceiling habits, streaks with bounce-back, weekly sessions with a guided Sunday reset, quarterly and monthly goals, GPA, money and wishlist, and my dream life, standards and don'ts.

Built with React + Vite as an installable PWA. Data syncs between devices through Supabase.

---

## 1. Run it on your laptop

```bash
npm install
npm run dev
```

Open the link it prints, usually http://localhost:5173. Until sync is set up, everything is saved in the browser on that device.

## 2. Put it on GitHub

1. Create a new repository on GitHub, for example `annaverse`.
2. In this folder:
   ```bash
   git init
   git add .
   git commit -m "AnnaVerse"
   git branch -M main
   git remote add origin https://github.com/<your-username>/annaverse.git
   git push -u origin main
   ```

## 3. Set up Supabase (free) for sync

1. Go to supabase.com, sign up, and create a **New project**. Pick a region close to Pakistan, for example Mumbai (ap-south-1).
2. Open **SQL Editor → New query**, paste everything in `supabase/setup.sql`, and click **Run**.
3. Open **Authentication → Emails → Magic Link** and make sure the email contains the code. Add this line anywhere in the template:
   ```
   Your code: {{ .Token }}
   ```
   Sign-in uses a 6-digit code rather than a link, so it works inside the installed app on your phone.
4. Open **Project Settings → API** and copy two values:
   - **Project URL**
   - **anon public** key

## 4. Deploy on Vercel (free)

1. Go to vercel.com, sign in with GitHub, click **Add New → Project**, and import `annaverse`.
2. Vercel detects Vite on its own. Before you click Deploy, open **Environment Variables** and add:
   - `VITE_SUPABASE_URL` = your Project URL
   - `VITE_SUPABASE_ANON_KEY` = your anon public key
3. Click **Deploy**. You get a link like `annaverse.vercel.app`.
4. In Supabase, go to **Authentication → URL Configuration** and set **Site URL** to that Vercel link.

The anon key is designed to be public. Your data is protected by the row-level security rules in `setup.sql`, so only your account can read your row.

## 5. Install it on your phone

- **Android (Chrome):** open your Vercel link, tap the ⋮ menu, then **Install app** or **Add to Home screen**.
- **iPhone (Safari):** open the link, tap Share, then **Add to Home Screen**.

Then open the app, go to **Me → Sync**, enter your email, and type in the 6-digit code. Do the same on your laptop. Both devices now share the same data.

## 6. Every new semester

Go to **Me → Semester timetable**. Rename the semester and set each weekday to *Full uni day*, *Late-start uni day* or *Free day*. Add the new semester under **Goals → GPA**. To change which habits are floor or ceiling on each kind of day, use **Me → Daily habits and day types**.

## How the parts work

- **Floor and ceiling:** the floor is the minimum that counts for that kind of day, and it fills the coffee. Ceiling habits add the crema on top. Meeting the floor counts as a win.
- **Streak with bounce-back:** a day counts when its floor is met. One missed day only pauses the streak. Two misses in a row end it.
- **Don'ts:** they're kept by default. Tap the ones you slipped on. Rules with an allowance, like sugar twice a month, show how many you've used this month.
- **Sunday reset:** six guided steps. The three priorities you set appear on Today for the whole next week.
- **Backup:** use **Me → Backup** to download all your data as a file. Restoring from that file brings it back.

## Changing the app

- Default content (habits, goals, lists): `src/data/defaults.js`. This is only used on first launch. After that, edit everything inside the app.
- Colours and fonts: the variables at the top of `src/index.css`.
- Screens: `src/screens/`.
