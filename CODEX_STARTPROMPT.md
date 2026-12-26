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

Mache im Projekt „Tamatem & Dina“ das 3D-Weihnachtsspiel „Wer hat Weihnachten geschüttelt?“ (Ordner weihnachten/) fertig zum Verschenken. Das Spiel ist bis zum Finale vollständig. Es geht nur noch um meine Rückmeldungen und den Feinschliff, nicht um neue Level. Es gibt zwei Versionen aus denselben Quellen:
- Dina & Tamatem: weihnachten/spiel.html, auf Deutsch, Englisch und Ägyptisch-Arabisch
- Elke & Thomas: weihnachten/spiel-elke-thomas.html, nur auf Deutsch

AUSGANGSSTAND
Hole zuerst den Zweig: git fetch origin claude/elegant-gauss-0sbhdl. Er ist nicht auf main. Baue auf diesem Stand auf.
Lies zuerst: AGENTS.md, weihnachten/README.md, weihnachten/PLAN.md, weihnachten/HUMOR.md und den Abschnitt zum Weihnachtsspiel in docs/STATUS.md. Das Hauptspiel in dist/ bleibt unverändert.

MEINE RÜCKMELDUNGEN
- Gespielt auf (Gerät, Browser): [eintragen]
- Läuft es flüssig, wird das Gerät warm? [eintragen]
- Ton: [eintragen]
- Rätsel, an denen ich hängen geblieben bin: [eintragen]
- Texte, die anders klingen sollen (Deutsch, Englisch, Arabisch): [eintragen]
- Sonstiges: [eintragen]

REGELN
1. Stil, Figuren, Bedienung und Rätsel bleiben, außer eine Rückmeldung verlangt etwas anderes.
2. Texte in allen drei Sprachen pflegen; jede Zeile muss für beide Paare passen. Keine Witze über Alter, Aussehen, Körper, Herkunft oder Religion.
3. Niemand läuft, fährt, rutscht, fliegt oder fällt durch Wände, Möbel oder andere Figuren.
4. Spielstände beider Versionen laufen ohne Neustart weiter (Fassung 1 bis 7, auch der weiteste Stand). Eine nötige Änderung am Format ausdrücklich umsetzen und testen.
5. Gespräche laufen nur über „Zurück“ und „Weiter“. Jede Version bleibt eine einzige HTML-Datei ohne Internetzugriff.

PRÜFEN
npm test (läuft für beide Paare) und tests/browser.cjs für alles, was sich geändert hat: Dina & Tamatem in drei Sprachen, Elke & Thomas auf Deutsch, bei 1100, 390 und 320 px. Mit AB= und BIS= lassen sich Teile gleichzeitig prüfen. Geänderte Stellen als Bild ansehen.

ABSCHLUSS
- Schicke mir beide HTML-Dateien.
- Aktualisiere die beiden privaten Seiten: https://claude.ai/artifact/Bwgyn18E1nBUdwA87JoADB (Dina & Tamatem) und https://claude.ai/artifact/4gs9j817SDnRcFX5WZ9ZpF (Elke & Thomas).
- docs/STATUS.md und bei Bedarf docs/DECISIONS.md aktualisieren. Prüfungen als ausgeführt, simuliert oder offen kennzeichnen.
- Commit und Push auf den Arbeitszweig, nicht nach main, kein Pull Request.
