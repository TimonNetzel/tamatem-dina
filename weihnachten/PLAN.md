# Plan für die weiteren Kugeln

Stand 25. Dezember 2026. Der Nutzer hat das Gesamtkonzept und den Prototyp gelobt. Alles unter „Vorschlag“ ist noch nicht einzeln abgenommen.

## Fertig

Dorfplatz, Verhör des Schneemanns, Höflichkeitsduell mit Tante Nussknacker, Finale mit eigener Beweiswahl und offenem Ende. Die Verdächtige hat Angst, weil heute Gans auf der Speisekarte steht. Dina und Tamatem halten sie nicht auf, sondern gehen ihr nach.

## Vorschlag, in dieser Reihenfolge

1. **Lebkuchen-Kanzlei:** Man hebt das Dach ab. Der Anwalt ist aus Lebkuchen und verliert Krümel, wenn er lügt. Er ist der Anwalt, den der Schneemann im Verhör verlangt hat. **Nächster Schritt.**
2. **Geschenkefabrik:** Kettenreaktion aus Rampen, Federn und Förderbändern. Falsche Aufbauten haben eigene Gags.
3. **Kamin:** Der Weihnachtsmann steckt seit Dienstag fest und hat deshalb als Einziger ein perfektes Alibi.
4. **Finale:** Schlittenfahrt durch alle Kugeln. Danach hängt man die Beweise als Schmuck an den Baum; nur eine schlüssige Kette bringt ihn zum Leuchten.
5. **Auflösung:** Gans Gudrun steht auf der Speisekarte und brauchte den Stern als Navigationslicht für die Flucht. Antworten aus dem Duell überführen sie („Die hält bis Ostern“). Man entscheidet, wie es mit ihr weitergeht. Der 24. ist dann vorbei; Dina kennt den Ausweg: Koptisches Weihnachten ist am 7. Januar. Für Elke & Thomas braucht dieser Ausweg eine eigene Herleitung, etwa über den König, der „zwei Wochen zu früh“ ist.

Die neuen Kugeln liegen erzählerisch zwischen Prototyp-Ende (Flucht der Gans) und Finale.

## Durchgehende Gags

- Der Weihnachtsmann steckt in jeder Kugel in einem anderen Kamin. Niemand fragt.
- Wachtmeister Rentier trägt in jeder Szene einen Verband mehr.
- Gudrun steht in jeder Kugel im Hintergrund, zunehmend schlecht verkleidet.
- Schütteln verändert jede Szene.

## Technische Leitplanken

- Zwei Besetzungen aus denselben Quellen: Dina & Tamatem (drei Sprachen) und Elke & Thomas (nur Deutsch). In Texten nie „Dina“ oder „Tamatem“ fest schreiben, sondern die Namen aus `cast.js` einsetzen; Figuren in Szenen über `A.lead()` und `A.partner()` holen; keine Pointe auf Alter oder Aussehen der beiden bauen.
- Neue Szenen bekommen in `scenes.js` ein `space` mit allen Hindernissen; Figuren bewegen sich nur über `S.go` und `moveAll`. `tests/wege.test.mjs` um die neue Kugel erweitern.
- Jeder gesammelte Beweis muss später gebraucht werden. Der Zustand eines Rätsels ist am Bild ablesbar.
- Spielstandschlüssel `wer-hat-weihnachten-geschuettelt-v1`, bei Elke & Thomas `wer-hat-weihnachten-geschuettelt-elke-thomas-v1`: Wer den Prototyp beendet hat (`scene: 'end'`), muss ohne Neustart weiterspielen können. Aktuell gilt Fassung 2; `migrate()` übernimmt Fassung 1. Weitere Migrationen ausdrücklich umsetzen und testen.
- Alles bleibt in einer Datei ohne Netzwerkzugriffe. Schütteln immer auch als Knopf.
- Höchstens fünf Antworten gleichzeitig, sonst wird es bei 320 px Breite zu eng.
