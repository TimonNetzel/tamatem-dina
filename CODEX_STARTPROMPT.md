Arbeite im Projekt „Tamatem & Dina – Zwischen den Zeilen“ an der Freigabe der Animationen für Level 1 „Lumenblüte“.

Ausgangsstand: Zweig level1-animationen enthält Paket 1 (Garten, Stationen 7–9, abgenommen) und Paket 2 (Arbeitstisch, Fieber, Packen, Schwelle, Fluss, Sturm, Morgen, Szenenwechsel). main enthält den Hofpilot von Level 2 (Speicherformat 11, über Pages veröffentlicht). Hole zuerst den aktuellen Stand von origin/level1-animationen und origin/main.

Meine Rückmeldung zu den neuen Szenen (Stil, Tempo, Menge, einzelne Stellen, echtes iPhone falls geprüft):
[HIER EINTRAGEN – ohne diese Rückmeldung nichts ändern und nicht mergen, sondern nachfragen]

Meine Entscheidung zur Freigabe:
[HIER EINTRAGEN: „nach main mergen und veröffentlichen“ oder „noch nicht mergen“ – ohne ausdrückliche Anweisung nicht nach main mergen oder pushen; jeder Push auf main startet den Pages-Workflow]

Lies zuerst:
- AGENTS.md und docs/START_HERE.md
- docs/STATUS.md, Abschnitte „Animationen Level 1 · Paket 2“ und „Paket 1“
- docs/plans/level-1-animationen.md und docs/DECISIONS.md (Abschnitte Animationen)
- vor einem Merge oder einer Veröffentlichung docs/DEPLOYMENT.md
- im Code: dist/scene-fx.js, Abschnitt „Scene animation layers“ in dist/style.css, die fx-Stellen in dist/app.js, tests/scene-fx.test.mjs und tests/browser-fx.py

Aufgabe:
1. Arbeite meine Rückmeldung ein (nur Animationen; Ablauf, Rätsel, Texte, Entscheidungen und Speicherformat 11 bleiben unverändert; nur transform und opacity; nichts wartet auf eine Animation; Abläufe über etwa 1,5 s überspringbar; reduzierte Bewegung zeigt sofort den Endzustand).
2. Wiederhole die Prüfungen: npm test (zuletzt 87 von 87); bei laufendem node server.mjs python tests/browser-fx.py, python tests/browser-smoke.py und python tests/browser-standalone.py (vorher node make-offline.mjs /tmp/tamatem-dina-offline.html) mit TD_CHROMIUM auf dem vorhandenen Chromium. Bei geändertem Code die Service-Worker-Cachekennung erhöhen.
3. Nur wenn ich oben ausdrücklich „nach main mergen“ geschrieben habe: origin/main in level1-animationen einmergen, Prüfungen wiederholen, dazu python tests/browser-campaign.py, dann nach main bringen und den Pages-Lauf sowie die ausgelieferte Seite prüfen. Sonst nur auf level1-animationen pushen.

Offen und nicht als erledigt auszugeben: echtes iPhone/Safari, mein Urteil zum Aussehen, menschliche Spielzeit, muttersprachliche Prüfung.

Abschluss: docs/STATUS.md und bei Bedarf docs/DECISIONS.md aktualisiert, Prüfungen als ausgeführt, simuliert oder offen gekennzeichnet, Commit und Push in der Antwort genannt, neuer Folgeauftrag in CODEX_STARTPROMPT.md.

---

# Zweiter Auftrag: Weihnachtsspiel (unabhängig vom Auftrag oben, einzeln kopieren)

Baue im Projekt „Tamatem & Dina“ das 3D-Weihnachtsspiel „Wer hat Weihnachten geschüttelt?“ (Ordner weihnachten/) um das nächste Level aus: den Kamin. Das Level soll in beiden Versionen laufen:
- Dina & Tamatem: weihnachten/spiel.html, auf Deutsch, Englisch und Ägyptisch-Arabisch
- Elke & Thomas: weihnachten/spiel-elke-thomas.html, nur auf Deutsch

AUSGANGSSTAND
Hole zuerst den Zweig: git fetch origin claude/upbeat-darwin-1s0fvq. Er ist nicht auf main. Baue auf diesem Stand auf. Beide Versionen entstehen aus denselben Quellen, also das Level nur einmal bauen und nichts kopieren. Namen, Sprachen und Speicherschlüssel stehen in src/cast.js. Das Hauptspiel in dist/ bleibt unverändert.

Lies zuerst: AGENTS.md, weihnachten/README.md, weihnachten/PLAN.md, weihnachten/HUMOR.md und in docs/CANON.md die Abschnitte zu Tamatem und Dina. Vorlagen für den Aufbau eines Levels sind weihnachten/src/factory.js (mit den reinen Regeln in chain.js) und weihnachten/src/office.js.

STIL
Der jetzige Stil gefällt mir, bitte genau so weiter: Holzfiguren mit Tuschekontur in der Schneekugel, dieselben Farben, dieselbe Bedienung, kurze Dialoge. Schau dir vor dem Bauen Bilder der vorhandenen Kugeln an, auch der Geschenkefabrik, und vergleiche das neue Level damit.

DAS LEVEL
Alle Kamine im Spiel sind ein einziger, sehr langer Kamin. Der Weihnachtsmann steckt seit Dienstag darin fest. Unter ihm steckt jetzt auch das Paket mit der Gans; er steht auf ihrem Kopf, und sie kommt erst weiter, wenn er draußen ist. Man soll ihn in diesem Level endlich ganz sehen und befreien.
- Die Butter „Eilig. Für den Kamin“ aus der Schublade des Anwalts wird hier gebraucht.
- Weil er seit Dienstag feststeckt, hat er als Einziger ein perfektes Alibi. Was er im Kamin gehört oder gesehen hat, hilft dem Fall.
- Der Stern leuchtet noch im Paket. Dina und Tamatem (bzw. Elke und Thomas) haben der Gans versprochen, dass es zu bleibt und alles gut wird. Sie helfen ihr weiter.
- Das Level beginnt nach dem bisherigen Ende. Am Schluss ist der Weg nach Süden frei, und es endet mit einem Hinweis auf die Schlittenfahrt durch alle Kugeln.
Überlege dir Ablauf, Rätsel und Witze und beschreibe sie mir kurz. Fang danach direkt an, ohne auf eine Antwort zu warten.

REGELN
1. Rätsel sind logisch: Der Zustand ist am Bild ablesbar, jeder Hinweis wird später gebraucht, Tipps helfen in drei Stufen. Alles geht durch Antippen, nicht nur durch Ziehen. Kein zweites Mal dasselbe Rätsel wie in Kanzlei oder Fabrik.
2. Schütteln verändert die Szene und ist Teil der Lösung.
3. Todernster Slapstick wie „Die nackte Kanone“ und „Monkey Island“, aber dosiert: Wichtiges für den Fall wird ernst gesagt, Witze stehen vor allem bei Freiwilligem und beim Scheitern, dazu ein stiller Moment.
4. Witze funktionieren in allen drei Sprachen, mit eigenem Wortwitz je Sprache. Keine Witze über Alter, Aussehen oder Körper, auch nicht über den Umfang des Weihnachtsmanns. Jede Zeile muss zu beiden Paaren passen.
5. Die laufenden Gags gehen weiter: ein Verband mehr am Wachtmeister, Gudrun schlecht verkleidet, der Weihnachtsmann im Kamin (hier wird der Gag eingelöst).
6. Niemand läuft, rutscht oder fällt durch Wände, Möbel oder andere Figuren.
7. Spielstände beider Versionen laufen ohne Neustart weiter: Fassung 4 mit erreichtem Ende beginnt im Kamin, Fassung 3 mit Ende weiterhin in der Geschenkefabrik, Fassung 1 und 2 in der Kanzlei. Das gilt auch für den getrennt gespeicherten weitesten Stand („-weit“). Der Kamin muss außerdem unter „Schneekugel aussuchen“ erscheinen.
8. Gespräche laufen nur über die Knöpfe „Zurück“ und „Weiter“, nicht durch Tippen ins Bild.
9. Alles bleibt je Version eine einzige HTML-Datei ohne Internetzugriff.

PRÜFEN
npm test (läuft für beide Paare) und tests/browser.cjs, um das neue Level erweitert: Dina & Tamatem in drei Sprachen, Elke & Thomas auf Deutsch, bei 1100, 390 und 320 px Breite. Sieh dir das Level in beiden Versionen als Bilder an, auch beim Schütteln und in jeder Bewegung.

ABSCHLUSS
- Schicke mir beide HTML-Dateien und je ein Bild des neuen Levels.
- Aktualisiere die beiden privaten Seiten: https://claude.ai/artifact/Bwgyn18E1nBUdwA87JoADB (Dina & Tamatem) und https://claude.ai/artifact/4gs9j817SDnRcFX5WZ9ZpF (Elke & Thomas).
- docs/STATUS.md, docs/DECISIONS.md und weihnachten/PLAN.md aktualisieren. Prüfungen als ausgeführt, simuliert oder offen kennzeichnen.
- Commit und Push auf den Arbeitszweig, nicht nach main, kein Pull Request.
- Gib mir einen fertigen Prompt für das Level danach, die Schlittenfahrt.

MEINE RÜCKMELDUNGEN ZUM BISHERIGEN SPIEL (zuerst einarbeiten, falls etwas dasteht):
[hier eintragen oder leer lassen]
