# DayFlow – Krypto Dashboard

Live Krypto-Dashboard mit direkten URLs für alle Unterseiten.

## Lokal starten

```bash
npm start
```

Dann im Browser öffnen: **http://localhost:3000**

## Direkt-Links (Unterseiten)

| Seite | URL |
|-------|-----|
| Startseite (Alle Coins) | http://localhost:3000/ |
| Top Gainer | http://localhost:3000/gainers |
| Top Loser | http://localhost:3000/losers |
| Watchlist | http://localhost:3000/watchlist |
| Preisvergleich | http://localhost:3000/compare |
| Coin-Detail (z. B. Bitcoin) | http://localhost:3000/coin/bitcoin |
| Coin-Detail (z. B. Ethereum) | http://localhost:3000/coin/ethereum |
| Jump Game | http://localhost:3000/game |

## Projektstruktur

- `index.html` – DayFlow Dashboard (Hauptseite)
- `game/index.html` – Jump Game
- `server.js` – lokaler Dev-Server mit SPA-Routing
