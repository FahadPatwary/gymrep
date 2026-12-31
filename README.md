<p align="center">
  <a href="https://gymrep.alekkho.com/"><img src="docs/banner.gif" alt="Gymrep. You lift. It counts. A small figure lifts the word GYMREP like a barbell while the reps are counted." width="100%"></a>
</p>

<p align="center">
  <a href="https://gymrep.alekkho.com/"><img src="https://img.shields.io/badge/Open_the_app-ffcb1f?style=for-the-badge" alt="Open the app" height="40"></a>
</p>

<p align="center">
  Free to use. No account. No app store. Works offline.
</p>

---

## Why this app?

Counting reps, holding the weight and timing the rest is a lot to think about in the gym. **Gymrep does the counting for you.** A voice tells you when to lower, hold, lift and rest. You just train.

## See it

<table>
  <tr>
    <th width="25%">Learn the move</th>
    <th width="25%">Read the timer</th>
    <th width="25%">Make your plan</th>
    <th width="25%">See your progress</th>
  </tr>
  <tr>
    <td align="center"><img src="docs/example.png" alt="Moving example of the lat pulldown with three steps" width="100%"></td>
    <td align="center"><img src="docs/timer.png" alt="Full-screen cardio timer" width="100%"></td>
    <td align="center"><img src="docs/plan.png" alt="Training plan for workout 1" width="100%"></td>
    <td align="center"><img src="docs/progress.png" alt="Chart of the weights lifted for one exercise" width="100%"></td>
  </tr>
  <tr>
    <td align="center" valign="top">Tap <b>?</b> to see how an exercise is done.</td>
    <td align="center" valign="top">Big numbers you can read from the treadmill.</td>
    <td align="center" valign="top">Plan 1 to 7 workouts and choose your days a week.</td>
    <td align="center" valign="top">Watch your weights go up.</td>
  </tr>
</table>

<sub>The progress picture shows sample data.</sub>

## What can it do?

- **Count your reps.** Pick one of four voices, or watch the screen.
- **Time your rest.** You always see how long is left before the next set.
- **Show you how.** Every exercise in the list has a moving example with three short steps.
- **Start at once.** A short plan is ready when you open the app. Change it to a full plan, a library plan or your own.
- **Pick a ready plan.** The library has 8 plans for home, dumbbells and the gym, based on public training advice.
- **Follow your plan.** Choose from 224 exercises, add your own, or paste a plan as text.
- **Play with your music.** Add a folder of songs from your phone and it becomes a playlist, or let the voice speak over your music app.
- **Remember your work.** Save your weights, workouts and body measurements.

## How to start

1. Open **[gymrep.alekkho.com](https://gymrep.alekkho.com/)** on your phone.
2. Add it to your home screen. The app offers this by itself, and you can also find it in **Settings → Install Gymrep**:
   - **iPhone:** in Safari, tap **Share**, then **Add to Home Screen**.
   - **Android:** in Chrome, open the menu, then tap **Install app** or **Add to Home screen**.
3. Tap **Start workout**.

The first visit downloads about 12 MB. After that, the app works with no internet.

## Is my data safe?

Your plan, workouts, measurements and songs stay on your own phone. You need no account, and there is no tracking.

**Changing phones?** You can turn on Google backup. Sign in once, and your plan and history are saved by themselves after every workout, or a little later if there is no internet. Body measurements are included only if you switch that on. On a new phone, sign in and everything comes back. Other users cannot open your backup, and you can delete it in Settings.

> [!IMPORTANT]
> Without Google backup, clearing your browser data for this site also deletes your plan and history.

## How I made it

I designed this app for my own gym training. Later, I want it to be useful for everyone. I set the goals, chose the features, checked each version and decided what to change. Most of the code was written with **Claude Code**, an AI coding assistant.

<details>
<summary><b>For developers</b></summary>

<br>

The app is plain HTML, CSS and JavaScript. It has no framework, no build step and no packages to install. To run it on your computer:

```bash
git clone https://github.com/FahadPatwary/gymrep.git
cd gymrep
npx serve
```

| Place | What it does |
|---|---|
| `index.html` | The page that opens |
| `src/app.js`, `src/app.css` | The app itself |
| `src/library.js` | The list of exercises |
| `src/moves.js`, `src/art.js` | The moving examples and small pictures |
| `assets/` | Fonts, icons, iPhone start pictures and the recorded voices |
| `docs/` | Pictures for this page |
| `sw.js` | Makes the app work offline |

**Changed a file?** Raise `VERSION` in `sw.js`, or phones will keep the old version. Raise `VOICE_VERSION` only when you change a file in `assets/voices/`.

</details>

## Thanks to

- [Barlow](https://github.com/jpt/barlow), the font by Jeremy Tribby ([SIL Open Font License](assets/fonts/OFL.txt))
- [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), the tool that made the voices (Apache License 2.0)

---

Made by [Alekkho](https://alekkho.com/)
