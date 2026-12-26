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

Baue im Projekt „Tamatem & Dina“ das 3D-Weihnachtsspiel „Wer hat Weihnachten geschüttelt?“ (Ordner weihnachten/) zu Ende: das Finale. Das Level soll in beiden Versionen laufen:
- Dina & Tamatem: weihnachten/spiel.html, auf Deutsch, Englisch und Ägyptisch-Arabisch
- Elke & Thomas: weihnachten/spiel-elke-thomas.html, nur auf Deutsch

AUSGANGSSTAND
Hole zuerst den Zweig: git fetch origin claude/modest-turing-wl8bc7. Er ist nicht auf main. Baue auf diesem Stand auf. Beide Versionen entstehen aus denselben Quellen, also das Level nur einmal bauen und nichts kopieren. Namen, Sprachen und Speicherschlüssel stehen in src/cast.js. Das Hauptspiel in dist/ bleibt unverändert.

Lies zuerst: AGENTS.md, weihnachten/README.md, weihnachten/PLAN.md, weihnachten/HUMOR.md und in docs/CANON.md die Abschnitte zu Tamatem und Dina. Vorlagen für den Aufbau eines Levels sind weihnachten/src/sleigh.js (Bewegungen als reine Funktionen, die die Tests nachrechnen) mit den reinen Regeln in weihnachten/src/slide.js, und für den Ort der Dorfplatz in weihnachten/src/scenes.js.

STIL
Der jetzige Stil gefällt mir, bitte genau so weiter: Holzfiguren mit Tuschekontur in der Schneekugel, dieselben Farben, dieselbe Bedienung, kurze Dialoge. Schau dir vor dem Bauen Bilder der vorhandenen Kugeln an, auch der Schlittenfahrt, und vergleiche das neue Level damit.

DAS LEVEL
Der Schlitten steht am Baum auf dem Dorfplatz. Das Paket ist zu, der Stern leuchtet darin. Am Baum sind acht Haken frei, für jeden Beweis einer.
- Man hängt die acht Beweise als Schmuck an den Baum: Spuren, Akte aus dem Eis, König, Aussage des Schneemanns, Speisekarte, Paketschein, Zeuge im Kamin, Fingerabdruck. Nur eine schlüssige Kette bringt den Baum zum Leuchten. Jeder Beweis wird gebraucht, und warum er wohin gehört, muss man aus dem bisherigen Spiel ableiten können.
- Auflösung für Gudrun: Sie hat den Stern nicht gestohlen, sondern nach dem Beben im Schnee gefunden. Sie wollte damit nach Süden, weil heute Gans auf der Speisekarte steht. Dr. Krümel hat gesagt: Das ist eine Fundsache, man muss sie nur zurückgeben. Die beiden haben versprochen, dass die Sache für sie gut ausgeht.
- Auflösung für das Beben: Geschüttelt wurde von draußen, der Finger ist so groß wie der Himmel. Wer das ist, wird jetzt klar. Es soll überraschen, sich aber aus dem Spiel ergeben und niemandem Angst machen.
- Das Paket darf jetzt aufgehen, aber nur, wenn Gudrun es selbst will. Der Stern muss zurück auf den Baum, und Gudrun braucht trotzdem einen guten Ausweg.
- Man entscheidet, wie es mit Gudrun weitergeht. Jede Wahl führt zu einem guten, eigenen Schluss.
- Offene Fäden, die passen: der Ersatzwichtel auf der Baumspitze wartet auf Ablösung; der König ist „zwei Wochen zu früh“; die Tante deckt für zwei; der Schneemann bleibt nur bis März; im Sack sind noch Geschenke; der 24. ist fast vorbei.
- Für Dina und Tamatem gibt es den Ausweg über das koptische Weihnachten am 7. Januar. Für Elke und Thomas braucht er eine eigene Herleitung, zum Beispiel über den König, der zwei Wochen zu früh ist.
- Das Level beginnt nach dem bisherigen Ende. Danach ist das Spiel fertig, mit einem richtigen Schlussbild.
Überlege dir Ablauf, Rätsel, Auflösung und Witze und beschreibe sie mir kurz. Fang danach direkt an, ohne auf eine Antwort zu warten.

REGELN
1. Rätsel sind logisch: Der Zustand ist am Bild ablesbar, jeder Hinweis wird gebraucht, Tipps helfen in drei Stufen. Alles geht durch Antippen, nicht nur durch Ziehen, und nichts hängt von schneller Reaktion ab. Kein zweites Mal dasselbe Rätsel wie in der Beweiswahl (drei aus fünf), der Kanzlei (Lügen und Schubladen), der Fabrik (Kettenreaktion), dem Kamin (Klappen, Reihenfolge der Nacht) oder der Schlittenfahrt (Rutschen auf Eis).
2. Schütteln verändert die Szene und ist Teil der Lösung. Im Finale darf es außerdem etwas bedeuten.
3. Todernster Slapstick wie „Die nackte Kanone“ und „Monkey Island“, aber dosiert: Wichtiges für den Fall wird ernst gesagt, Witze stehen vor allem bei Freiwilligem und beim Scheitern, dazu ein stiller Moment. Der Schluss darf warm sein.
4. Witze funktionieren in allen drei Sprachen, mit eigenem Wortwitz je Sprache. Keine Witze über Alter, Aussehen, Körper, Herkunft oder Religion. „Rentner“ bleibt ein Wortspiel des Wachtmeisters über sich selbst. Jede Zeile muss zu beiden Paaren passen.
5. Die laufenden Gags kommen zu einem Abschluss: die Verbände des Wachtmeisters, Gudruns schlechte Verkleidungen. Der Weihnachtsmann ist frei und steckt nicht noch einmal fest.
6. Niemand läuft, fährt, rutscht oder fällt durch Wände, Möbel oder andere Figuren.
7. Spielstände beider Versionen laufen ohne Neustart weiter: Fassung 6 mit erreichtem Ende beginnt im Finale, Fassung 5 mit Ende weiterhin in der Schlittenfahrt, Fassung 4 im Kamin, Fassung 3 in der Geschenkefabrik, Fassung 1 und 2 in der Kanzlei. Das gilt auch für den getrennt gespeicherten weitesten Stand („-weit“). Das Finale muss außerdem unter „Schneekugel aussuchen“ erscheinen.
8. Gespräche laufen nur über die Knöpfe „Zurück“ und „Weiter“, nicht durch Tippen ins Bild.
9. Alles bleibt je Version eine einzige HTML-Datei ohne Internetzugriff.

PRÜFEN
npm test (läuft für beide Paare) und tests/browser.cjs, um das neue Level erweitert: Dina & Tamatem in drei Sprachen, Elke & Thomas auf Deutsch, bei 1100, 390 und 320 px Breite. Mit AB= und BIS= lassen sich die Teile gleichzeitig prüfen. Sieh dir das Level in beiden Versionen als Bilder an, auch beim Schütteln, in jeder Bewegung und bei jedem Schluss.

ABSCHLUSS
- Schicke mir beide HTML-Dateien und je ein Bild des neuen Levels.
- Aktualisiere die beiden privaten Seiten: https://claude.ai/artifact/Bwgyn18E1nBUdwA87JoADB (Dina & Tamatem) und https://claude.ai/artifact/4gs9j817SDnRcFX5WZ9ZpF (Elke & Thomas).
- docs/STATUS.md, docs/DECISIONS.md und weihnachten/PLAN.md aktualisieren. Prüfungen als ausgeführt, simuliert oder offen kennzeichnen.
- Commit und Push auf den Arbeitszweig, nicht nach main, kein Pull Request.
- Sag mir am Ende, was vor dem Verschenken noch offen ist, zum Beispiel ein echtes iPhone und die arabischen Texte.

MEINE RÜCKMELDUNGEN ZUM BISHERIGEN SPIEL (zuerst einarbeiten, falls etwas dasteht):
[hier eintragen oder leer lassen]
