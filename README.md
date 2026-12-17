# Livestock Care

An easy, voice-friendly livestock management app for rural farmers. It helps farmers track animals, vaccines, symptoms, breeding, feed, milk, money, government schemes, selling, and community help.

The app works offline after the first load, installs on a phone like an app, and stores all data on the device. Nothing is sent to a server.

## Features

| Feature | Where | Status |
|---|---|---|
| Animal registry with photos and family links | `js/views/animals.js` | Built |
| Vaccine schedule with reminders and "given today" | `js/views/health.js` | Built |
| Tap-based symptom checker | `js/views/health.js`, `js/logic.js` | Built |
| Treatment log with withdrawal (safe-to-sell) dates | `js/views/health.js` | Built |
| Heat calendar, breeding log, expected calving | `js/views/breeding.js` | Built |
| Calf growth log | `js/views/breeding.js` | Built |
| Feed calculator and fodder countdown | `js/views/feeding.js` | Built |
| Daily milk log, 14-day chart, low-yield flags | `js/views/milk.js` | Built |
| Income, expenses, profit per animal | `js/views/finance.js` | Built |
| Scheme suggestions and help directory | `js/views/schemes.js` | Built (rules are a guide) |
| Market listings with WhatsApp sharing | `js/views/market.js` | Built |
| Ask-a-vet and neighbour community board | `js/views/community.js` | Built locally (vet replies need a backend) |
| Reminders and alerts on the home screen | `js/logic.js` (`reminders`) | Built |
| Read reminders aloud, voice number input | `js/voice.js` | Built (browser support varies) |
| Hindi labels for navigation | `js/i18n.js` | Partial (add more languages there) |
| Offline use and install to home screen | `service-worker.js`, `manifest.webmanifest` | Built |
| Backup and restore | `js/views/dashboard.js`, `js/store.js` | Built |

## Project layout

```
livestock-app/
├── index.html              App shell
├── manifest.webmanifest    Install-to-home-screen settings
├── service-worker.js       Offline caching
├── css/styles.css          Styles (large touch targets, mobile first)
├── js/
│   ├── app.js              Router and navigation
│   ├── store.js            Data storage (localStorage) and backup
│   ├── logic.js            Pure calculations: vaccines, heat, feed, reminders
│   ├── ui.js               Small helpers (escaping, photos, money)
│   ├── i18n.js             Language strings
│   ├── voice.js            Speech output and voice input
│   └── views/              One file per feature screen
├── tests/logic.test.js     Tests for the calculations
├── package.json
└── README.md
```

## Run it locally

You need any modern browser. Node.js is only needed to run the tests.

```bash
cd livestock-app
python3 -m http.server 8080
```

Then open http://localhost:8080. Service workers only work on `localhost` or HTTPS, so do not open `index.html` directly from the file system.

## Run the tests

```bash
npm test
```

## Put it on GitHub

```bash
git init
git add .
git commit -m "Initial livestock care app"
git branch -M main
git remote add origin https://github.com/<your-user>/livestock-app.git
git push -u origin main
```

To publish a live version, enable GitHub Pages in the repository settings (Deploy from branch, `main`, root folder).

## Important notes

- **Calculations are approximate.** Feed amounts use simple rules of thumb (2.5% of body weight as dry feed, 0.4 kg concentrate per litre of milk). Vaccine intervals and withdrawal periods must be checked against the product label and the local veterinary guidance. Always confirm with a vet.
- **Scheme information is a guide.** Eligibility rules change. Farmers should confirm with the official office before applying.
- **Data stays on the phone.** Use the backup button on the Home tab regularly. Clearing browser data erases the records.
- **Photos are compressed** to keep storage small. Browser storage is limited (about 5 MB), so a few hundred photos may fill it.
- **Voice input** recognises digits (for example "2.5") but not number words ("two and a half"). Browser support varies, especially on iPhone.

## Roadmap

- Server-side sync and login, so records can move to a new phone
- Real vet replies to questions (needs a backend and a vet network)
- Full Odia, Hindi, and regional translations in `js/i18n.js`
- SMS and voice-call reminders through an SMS gateway
- Live market prices from cooperatives and mandis
- Icons for the home screen (add `icons/icon-192.png` and `icons/icon-512.png` and list them in `manifest.webmanifest`)

## License

MIT. Add a `LICENSE` file before publishing.
