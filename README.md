# Gym rep coach

A gym timer that counts your reps and tells you when to lower, hold and lift. It runs in the browser and works with no internet after the first visit.

**Open the app:** [https://fahadpatwary.github.io/gymrep/](https://gymrep.fahadpatwary.com/)

## What it does

- **Leads your sets.** A voice counts each rep, the hold and the rest. Choose from four voices, or tap to count yourself.
- **Your own plan.** One to seven training days, built from a list of 224 exercises, your own exercises, or a pasted text plan.
- **Shows how.** Tap **?** next to an exercise for a moving example with three short steps.
- **Cardio timer.** A full-screen countdown you can read from the treadmill.
- **Music.** Play your own music files, or keep your music app running behind the coach.
- **History and body measurements.** Weights, past workouts and progress charts.

## Put it on your phone

- **iPhone:** open the link in Safari, tap Share, then **Add to Home Screen**.
- **Android:** open the link in Chrome, open the menu, then tap **Install app** or **Add to Home screen**.

The first visit downloads about 12 MB, most of it the voices.

## Your data

Your plan, history, measurements and music stay in your browser on your device. There is no account and no tracking. Clearing the browser's data for this site deletes them.

## How this was made

I designed this app for my own gym training, with the aim of making it useful for everyone later. I set the goals, decided the features, reviewed each version and directed the changes. Most of the code was written with Claude Code, an AI coding assistant.

Some of the decisions I made along the way:

- **Offline first.** The app has to keep working in a gym with no internet.
- **Easy to understand.** I turned down early designs that had too many colours or put everything on one long page. The app now has separate pages and one accent colour.
- **Fast planning.** Building a plan has to be quick for a trainee and for a trainer, so I asked for a simpler way to add exercises.
- **Help during the workout.** I asked for realistic voices, moving examples for each exercise, and a full-screen timer for cardio machines.
- **Music without extra work.** Adding songs one by one took too long, so I chose to let the coach speak over the user's own music app.

## For developers

Plain HTML, CSS and JavaScript, with no build step and no dependencies. Serve the folder with any static web server:

```
npx serve
```

| File | What is in it |
|---|---|
| `index.html`, `app.css`, `app.js` | The app |
| `library.js` | The exercise list |
| `moves.js`, `art.js` | The moving examples and small pictures |
| `voices/` | The recorded voices |
| `sw.js` | Offline storage |

After changing any file, raise `VERSION` in `sw.js`, or phones keep the old version. Raise `VOICE_VERSION` only when a file in `voices/` changes.

## Credits

- Fonts: [Barlow](https://github.com/jpt/barlow) by Jeremy Tribby, SIL Open Font License ([fonts/OFL.txt](fonts/OFL.txt))
- Voices: made with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), Apache License 2.0
