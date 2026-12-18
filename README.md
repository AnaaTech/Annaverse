# AnnaVerse

A personal app for my 2027 arc. It covers daily floor and ceiling habits, streaks with bounce-back, weekly sessions with a guided Sunday reset, quarterly and monthly goals, GPA, money and wishlist, and my dream life, standards and don'ts.

Built with React + Vite as an installable PWA. Data syncs between devices through Supabase.

Every new semester

Go to **Me → Semester timetable**. Rename the semester and set each weekday to *Full uni day*, *Late-start uni day* or *Free day*. Add the new semester under **Goals → GPA**. To change which habits are floor or ceiling on each kind of day, use **Me → Daily habits and day types**.

## How the parts work

- **Floor and ceiling:** the floor is the minimum that counts for that kind of day, and it fills the coffee. Ceiling habits add the crema on top. Meeting the floor counts as a win.
- **Streak with bounce-back:** a day counts when its floor is met. One missed day only pauses the streak. Two misses in a row end it.
- **Don'ts:** they're kept by default. Tap the ones you slipped on. Rules with an allowance, like sugar twice a month, show how many you've used this month.
- **Sunday reset:** six guided steps. The three priorities you set appear on Today for the whole next week.
- **Backup:** use **Me → Backup** to download all your data as a file. Restoring from that file brings it back.

