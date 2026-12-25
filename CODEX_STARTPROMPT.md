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

Baue im Projekt „Tamatem & Dina“ das 3D-Weihnachtsspiel „Wer hat Weihnachten geschüttelt?“ (Ordner weihnachten/) um das nächste Level aus: die Schlittenfahrt. Das Level soll in beiden Versionen laufen:
- Dina & Tamatem: weihnachten/spiel.html, auf Deutsch, Englisch und Ägyptisch-Arabisch
- Elke & Thomas: weihnachten/spiel-elke-thomas.html, nur auf Deutsch

AUSGANGSSTAND
Hole zuerst den Zweig: git fetch origin claude/gracious-knuth-59qq03. Er ist nicht auf main. Baue auf diesem Stand auf. Beide Versionen entstehen aus denselben Quellen, also das Level nur einmal bauen und nichts kopieren. Namen, Sprachen und Speicherschlüssel stehen in src/cast.js. Das Hauptspiel in dist/ bleibt unverändert.

Lies zuerst: AGENTS.md, weihnachten/README.md, weihnachten/PLAN.md, weihnachten/HUMOR.md und in docs/CANON.md die Abschnitte zu Tamatem und Dina. Vorlagen für den Aufbau eines Levels sind weihnachten/src/chimney.js (Bewegungen als reine Funktionen, die die Tests nachrechnen) und weihnachten/src/factory.js (mit den reinen Regeln in chain.js).

STIL
Der jetzige Stil gefällt mir, bitte genau so weiter: Holzfiguren mit Tuschekontur in der Schneekugel, dieselben Farben, dieselbe Bedienung, kurze Dialoge. Schau dir vor dem Bauen Bilder der vorhandenen Kugeln an, auch des Kamins, und vergleiche das neue Level damit.

DAS LEVEL
Weihnachtsmann und Paket sitzen im Schlitten auf dem Dach. Der Weg nach Süden ist frei und führt durch alle Schneekugeln: Fabrik, Kanzlei, Tante, Verhörraum, Dorfplatz. Es fehlt nur jemand, der zieht.
- Das Geschirr am Schlitten ist leer. Ein Rentier wäre da, aber der Wachtmeister sagt, er sei schon Rentner. Das wird hier gelöst.
- Der Stern leuchtet im Paket und zeigt den Weg. Das Paket bleibt zu, das haben Dina und Tamatem (bzw. Elke und Thomas) versprochen.
- In jeder Kugel, durch die der Schlitten kommt, zählt etwas, das man von dort schon kennt: eine Figur, ein Gegenstand oder eine Eigenart. Kein Ort ist nur Kulisse.
- Offene Fäden, die passen: der Sack mit den Geschenken liegt noch unten im Kamin; bei der Tante haben die beiden versprochen, zum Tee durch die Tür zu kommen; in der Nacht, als der Stern fiel, gab es ein Beben, das nicht in der Liste des Wachtmeisters steht. Wer da geschüttelt hat, darf hier einen Hinweis bekommen, aufgelöst wird es erst im Finale.
- Das Level beginnt nach dem bisherigen Ende. Am Schluss kommt der Schlitten am Baum auf dem Dorfplatz an, und es endet mit einem Hinweis auf das Finale: Dort hängt man die Beweise als Schmuck an den Baum.
Überlege dir Ablauf, Rätsel und Witze und beschreibe sie mir kurz. Fang danach direkt an, ohne auf eine Antwort zu warten.

REGELN
1. Rätsel sind logisch: Der Zustand ist am Bild ablesbar, jeder Hinweis wird später gebraucht, Tipps helfen in drei Stufen. Alles geht durch Antippen, nicht nur durch Ziehen, und nichts hängt von schneller Reaktion ab. Kein zweites Mal dasselbe Rätsel wie in Kanzlei (Lügen und Schubladen), Fabrik (Kettenreaktion) oder Kamin (Klappen, Reihenfolge der Nacht).
2. Schütteln verändert die Szene und ist Teil der Lösung.
3. Todernster Slapstick wie „Die nackte Kanone“ und „Monkey Island“, aber dosiert: Wichtiges für den Fall wird ernst gesagt, Witze stehen vor allem bei Freiwilligem und beim Scheitern, dazu ein stiller Moment.
4. Witze funktionieren in allen drei Sprachen, mit eigenem Wortwitz je Sprache. Keine Witze über Alter, Aussehen, Körper, Herkunft oder Religion. „Rentner“ bleibt ein Wortspiel des Wachtmeisters über sich selbst. Jede Zeile muss zu beiden Paaren passen.
5. Die laufenden Gags gehen weiter: der Wachtmeister bekommt noch einen Verband, Gudrun ist schlecht verkleidet. Der Weihnachtsmann ist frei und steckt nicht noch einmal fest.
6. Niemand läuft, fährt, rutscht oder fällt durch Wände, Möbel oder andere Figuren.
7. Spielstände beider Versionen laufen ohne Neustart weiter: Fassung 5 mit erreichtem Ende beginnt in der Schlittenfahrt, Fassung 4 mit Ende weiterhin im Kamin, Fassung 3 in der Geschenkefabrik, Fassung 1 und 2 in der Kanzlei. Das gilt auch für den getrennt gespeicherten weitesten Stand („-weit“). Die Schlittenfahrt muss außerdem unter „Schneekugel aussuchen“ erscheinen.
8. Gespräche laufen nur über die Knöpfe „Zurück“ und „Weiter“, nicht durch Tippen ins Bild.
9. Alles bleibt je Version eine einzige HTML-Datei ohne Internetzugriff.

PRÜFEN
npm test (läuft für beide Paare) und tests/browser.cjs, um das neue Level erweitert: Dina & Tamatem in drei Sprachen, Elke & Thomas auf Deutsch, bei 1100, 390 und 320 px Breite. Mit AB= und BIS= lassen sich die Teile gleichzeitig prüfen. Sieh dir das Level in beiden Versionen als Bilder an, auch beim Schütteln und in jeder Bewegung.

ABSCHLUSS
- Schicke mir beide HTML-Dateien und je ein Bild des neuen Levels.
- Aktualisiere die beiden privaten Seiten: https://claude.ai/artifact/Bwgyn18E1nBUdwA87JoADB (Dina & Tamatem) und https://claude.ai/artifact/4gs9j817SDnRcFX5WZ9ZpF (Elke & Thomas).
- docs/STATUS.md, docs/DECISIONS.md und weihnachten/PLAN.md aktualisieren. Prüfungen als ausgeführt, simuliert oder offen kennzeichnen.
- Commit und Push auf den Arbeitszweig, nicht nach main, kein Pull Request.
- Gib mir einen fertigen Prompt für das Level danach, das Finale.

MEINE RÜCKMELDUNGEN ZUM BISHERIGEN SPIEL (zuerst einarbeiten, falls etwas dasteht):
[hier eintragen oder leer lassen]
