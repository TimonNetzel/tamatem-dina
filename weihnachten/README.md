# Wer hat Weihnachten geschüttelt?

Komischer 3D-Krimi mit Tamatem & Dina in sechs Schneekugeln. Eigenständiges Projekt, begonnen am 25. Dezember 2026; fünfte Fassung mit Lebkuchen-Kanzlei, Geschenkefabrik und Kamin vom selben Tag. Er verändert das Hauptspiel in `dist/` nicht und teilt keine Spielstände mit ihm.

- **Spielen:** `spiel.html` im Browser öffnen. Eine einzige Datei, ohne Netzwerkzugriffe.
- **Zweite Besetzung:** `spiel-elke-thomas.html` ist dasselbe Spiel mit Elke und Thomas statt Dina und Tamatem, nur auf Deutsch und mit eigenem Spielstand. Beide Dateien entstehen aus denselben Quellen; Namen, Sprachen und Speicherschlüssel stehen in `src/cast.js`, die Figuren in `src/actors.js`.
- **Ändern:** Quellen liegen in `src/`. Danach `npm install` und `npm run build`; beide HTML-Dateien werden erzeugt und mit eingecheckt.
- **Prüfen:** `npm test` (läuft für beide Besetzungen), dazu `node tests/browser.cjs de 390 780 1 1` (ganzer Durchlauf; Playwright nötig; mit `SPIEL=spiel-elke-thomas.html` davor die zweite Besetzung, mit `AB=fabrik` erst ab der Geschenkefabrik, mit `AB=kamin` nur der Kamin, mit `BIS=fabrik` oder `BIS=kamin` nur bis dorthin; so lassen sich die Teile gleichzeitig prüfen).

| Datei | Inhalt |
|---|---|
| `src/copy.js` | alle Texte in drei Sprachen, Regeln in [HUMOR.md](HUMOR.md) |
| `src/cast.js` | Besetzungen: Dina & Tamatem, Elke & Thomas |
| `src/state.js` | reine Spiellogik, Spielstand, Teilziele |
| `src/nav.js` | Hindernisse, Wege und vorab geprobte Stürze |
| `src/kit.js` | Baukasten für Netze, Maserung, Tuschekontur |
| `src/actors.js` | Figuren, Sprechbewegung, Sturz beim Schütteln |
| `src/scenes.js` | Dorfplatz, Verhörraum, Wohnzimmer (auch Beweiswahl) |
| `src/office.js` | Lebkuchen-Kanzlei, von außen und innen |
| `src/factory.js` | Geschenkefabrik: Maschine, Turm, Band, Paket |
| `src/chain.js` | Regeln und Kugelweg der Kettenreaktion, gemeinsam für Bild, Ablauf und Tests |
| `src/chimney.js` | Kamin: Schacht, Klappen, Butter, Trittsteine, Aufstieg, Schlitten; Bewegungen als reine Funktionen für die Tests |
| `src/audio.js` | erzeugte Klänge und Spieluhr („O Tannenbaum“, gemeinfrei) |
| `src/main.js` | Kamera, Ablauf, Bedienung |

## Bedienung

Gespräche blättern nur über „Zurück“ und „Weiter“ (oder Eingabe- und Leertaste); ein Tipp ins Bild tut währenddessen nichts. „Zurück“ zeigt nur den Text noch einmal, Entscheidungen und Bewegungen bleiben. Im Menü stehen „Letzte Gespräche“ und „Schneekugel aussuchen“. Wer mitten in einem Gespräch schließt, bekommt es beim Weiterspielen zum Nachlesen. Von vorn beginnen fragt nach.

Gespeichert wird im Browser unter dem Schlüssel aus `cast.js`: der laufende Stand, mit `-weit` der weiteste Stand (bleibt bei Neustart und Kugelauswahl erhalten), mit `-talk` die letzten vier Gespräche als Textkennungen.

## Ablauf

1. **Dorfplatz:** Spuren am Baum (Mond herunterziehen), Akte im Eis (zweimal schütteln, dann lesen), Kronzeuge auf der Rückseite. Danach spricht man den Schneemann selbst an.
2. **Verhör:** Reif heißt zu kalt, Tropfen heißt zu heiß. Wer redet, wird warm und braucht weniger Lampe; Zugluft und Schütteln kühlen. Jede falsche Behauptung widerlegt genau ein Beweis vom Dorfplatz.
3. **Tante:** Schütteln löst die Karte aus dem Sessel. Im Duell darf man nach der richtigen Antwort fragen. Zwei alte Antworten passen am Ende auf neue Fragen.
4. **Beweiswahl:** Drei von fünf Beweisen passen nur auf die Täterin. Mit jedem richtigen schleicht sie näher und flieht am Schluss mit dem Stern.
5. **Lebkuchen-Kanzlei:** Schütteln löst den Zuckerguss, dann lässt sich das Dach abheben. Innen drei Fragen an den Anwalt: Neue Krümel auf dem Tisch heißen Lüge, also gilt das Gegenteil. Schütteln räumt den Tisch für die nächste Frage. Reihe, Zeichen und Farbe ergeben eine von acht Schubladen. Zuletzt klebt man seinen Arm mit dem Zuckerguss an, der schon das Dach gehalten hat. Die Spur führt zur Geschenkefabrik.
6. **Geschenkefabrik:** Schütteln wirft den Paketturm um und gibt die Bauteile frei. Rampe heißt eine Reihe tiefer, Band gleiche Reihe, Feder eine Reihe höher. Die Kugel stempelt die Bilder, an denen sie vorbeirollt; der Goldrahmen zeigt vorher, welche das sind. Auf dem Etikett muss stehen, was auf dem Paketschein steht: Süden, heute Nacht, Stehlampe. Der Schichtleiter verschickt nur Lampen, die leuchten; das sieht man erst, wenn man das Licht ausschaltet. Das Paket fährt in den Kamin und bleibt unter dem Weihnachtsmann stecken.
7. **Kamin:** Schütteln holt den Ruß herunter. Vier Klappen führen in frühere Kugeln; was davor liegt, verrät, wohin. Hinter der Klappe mit den Krümeln liegt die Butter aus der Kanzlei, steinhart. Weich wird sie nur an der Klappe, deren Ränder glühen: Dort steht die Verhörlampe auf Grill. Schütteln löst den gebutterten Sack und vier Trittsteine mit eingeritzten Bildern: was der Weihnachtsmann in der Tatnacht gehört hat. In der richtigen Reihenfolge eingesetzt (Beben, Stern fällt, Schritte, Flügel) tragen sie ihn nach oben und klären den Fall: Der Stern lag schon im Schnee. Zuletzt sprengt Schütteln den Schneedeckel. Weihnachtsmann und Paket sitzen im Schlitten.

## Nicht enthalten

Geplant laut [PLAN.md](PLAN.md): Schlittenfahrt, Auflösung mit Gans Gudrun, Schütteln per Bewegungssensor, Sprachaufnahmen.

Bibliothek: three.js 0.187 (MIT). Schriften: Lalezar und Baloo Bhaijaan 2 (SIL OFL 1.1).
