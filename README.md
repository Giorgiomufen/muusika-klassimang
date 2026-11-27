# Muusika klassimäng (20. saj muusika)

Kahoot-style class game for the music test "Arengusuunad 20. saj I poolel USA-s, Euroopas ja Venemaal"
(Gershwin, Bartók, Orff, Britten, Prokofjev, Šostakovitš). Built 2026-11-27.

**Live:** https://giorgiomufen.github.io/muusika-klassimang/?v=6
**Sister game (music only):** `../muusika-kuulamismang` → https://giorgiomufen.github.io/muusika-kuulamismang/

## How to run in class
1. Projector laptop: open the link → **Host a game on the projector**. Shows QR + 4-letter code, 15 min default (−5/+5).
2. Students scan the QR (code is prefilled) or open the link and type the code + their name.
3. **Start** → timer and live leaderboard (score, ✓ correct / ✗ wrong per player) on the projector.
4. Time runs out (or **End now** tapped twice) → podium. **New game** = new code.

Do not close the projector tab: the host browser *is* the game server. Reloading it (`#host`) resumes the same game.

## How it works
Static site on GitHub Pages, no backend, no accounts.
- `game.js` – host + player logic. Host keeps all state (in localStorage too, so reload resumes).
- Two transports, both used at once:
  - **PeerJS (WebRTC)** direct phone → host (`PREFIX = "muusika20-klass-v1-"`).
  - **MQTT relay fallback** over public brokers (shiftr.io on port 443, EMQX 8084, HiveMQ 8884), topic `mk20klass-v1/<CODE>`.
    Needed for phones on mobile data / Wi-Fi with client isolation. Host listens on all brokers; player uses the first that connects.
  - Answers go over one channel only (P2P if open, else relay), so nothing is counted twice.
- `questions.js` – content: 65 text questions, 6 "Kes on pildil?" (sprite `portraits.jpg`), 11 listening questions (`clips/*.mp3`, 40 s each).
- Scoring: 100 per correct + streak bonus (20 per streak step, max +100). Wrong answers re-queue 4 questions later.
- Vendored libs: `peerjs.min.js` 1.5.4, `qrcode.js` (qrcode-generator 1.4.4), `mqtt.min.js` 5.10.1.
- Cache busting: scripts are loaded with `?v=N`; bump N in `index.html` (and in the QR URL in `game.js`) when changing code.

## Sources
- Content only from the 3 worksheets (`Gümnaasium…/Muusika/Kt and duolingo on 27-11-2026/toolehed`) and the eKool homework text.
- Portraits cropped from the worksheet photo. Audio cut from YouTube recordings (school use).
- Full question list for reading: `Gümnaasium…/Muusika/Kt and duolingo on 27-11-2026/Kõik küsimused.html`.

## Tested
Playwright: 25 simulated players (join, play, leaderboard, end, podium, restart); players with WebRTC disabled and all
non-443 ports blocked still join via the relay; QR prefill; no page errors.

## Dead end (for reference)
First version ran on Macaly (TanStack + Convex, app `r9gphbxd77b9bvedqqp4yzm6`). The Convex deployment got paused
(free-tier limit) during the 25-player load test, so it was replaced by this backend-free version.
