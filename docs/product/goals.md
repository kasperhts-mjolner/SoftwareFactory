# Product goals — Run Tracker (web)

The agents read this file to decide what fits the product. Keep it short and current.

## Vision
A simple, fast run tracker in the browser. Track a run, see your pace and distance,
and see your progress over time. No account needed to get started.

## Target users
- Hobby runners, 1–5 runs per week
- Use a phone browser during the run, and a phone or desktop afterwards

## In scope
- Recording runs (start, pause, stop) with the browser Geolocation API
- Run stats: distance, duration, pace, splits, elevation if available
- Run history and simple progress charts
- Settings: units (km/miles), theme
- Data stored locally in the browser, with optional export (GPX/CSV)

## Out of scope (for now)
- Social features (friends, feeds, comments, live sharing)
- Video or audio streaming
- Native wearable integrations
- Paid plans or payments

## Cost limits
- Hosting must fit a free static-hosting tier
- No new paid APIs or services without human approval
- No server-side storage of user data without human approval

## Privacy
- Location data is health-adjacent personal data (GDPR applies)
- Keep data on the device unless the user exports it
- No third-party tracking scripts

## Tech constraints
- React + TypeScript SPA (Vite), React Router, Zustand for state
- Unit and component tests: Vitest + React Testing Library. E2E tests: Playwright
- Must work in current mobile Safari and Chrome
