# Wer hat Weihnachten geschüttelt?

Komischer 3D-Krimi mit Tamatem & Dina in drei Schneekugeln. Eigenständiger Prototyp vom 25. Dezember 2026. Er verändert das Hauptspiel in `dist/` nicht und teilt keine Spielstände mit ihm.

- **Spielen:** `spiel.html` im Browser öffnen. Eine einzige Datei, ohne Netzwerkzugriffe.
- **Ändern:** Quellen liegen in `src/`. Danach `npm install` und `npm run build`; `spiel.html` wird erzeugt und mit eingecheckt.
- **Prüfen:** `npm test`, dazu `node tests/browser.cjs de 390 780 1 1` (ganzer Durchlauf; Playwright nötig).

| Datei | Inhalt |
|---|---|
| `src/copy.js` | alle Texte in drei Sprachen, Regeln in [HUMOR.md](HUMOR.md) |
| `src/state.js` | reine Spiellogik, Spielstand, Teilziele |
| `src/kit.js` | Baukasten für Netze, Maserung, Tuschekontur |
| `src/actors.js` | Figuren, Sprechbewegung, Sturz beim Schütteln |
| `src/scenes.js` | Dorfplatz, Verhörraum, Wohnzimmer, Finale |
| `src/audio.js` | erzeugte Klänge und Spieluhr („O Tannenbaum“, gemeinfrei) |
| `src/main.js` | Kamera, Ablauf, Bedienung |

## Ablauf

1. **Dorfplatz:** Spuren (Mond herunterziehen), Akte im Eis (schütteln), Kronzeuge auf der Rückseite.
2. **Verhör:** Jede Frage braucht die passende Lampenstufe. Zu heiß schmilzt der Zeuge, Schütteln baut ihn wieder auf.
3. **Höflichkeitsduell:** Verlorene Runden lehren die richtige Antwort. Zwei alte Antworten passen am Ende auf neue Fragen.
4. **Finale:** Die Verdächtige steht direkt hinter den Ermittlern. Die Geschichte endet offen.

## Nicht enthalten

Geplant laut [PLAN.md](PLAN.md): Geschenkefabrik, Schlittenfahrt, Auflösung mit Gans Gudrun, Schütteln per Bewegungssensor, Sprachaufnahmen.

Bibliothek: three.js 0.187 (MIT). Schriften: Lalezar und Baloo Bhaijaan 2 (SIL OFL 1.1).
