# Plan für die weiteren Kugeln

Stand 25. Dezember 2026. Der Nutzer hat das Gesamtkonzept und den Prototyp gelobt. Alles unter „Vorschlag“ ist noch nicht einzeln abgenommen.

## Fertig

Dorfplatz, Verhör des Schneemanns, Höflichkeitsduell mit Tante Nussknacker, eigene Beweiswahl und Flucht der Gans. Danach die Lebkuchen-Kanzlei (Dach abheben, Krümel verraten Lügen, Schublade finden, Arm ankleben). Danach die Geschenkefabrik (Paketturm umschütteln, Kettenreaktion aus Rampe, Feder und Band bauen, Etikett nach dem Paketschein stempeln, Licht ausschalten). Neues offenes Ende: Das Paket nach Süden steckt im Kamin, unter dem Weihnachtsmann. Die Verdächtige hat Angst, weil heute Gans auf der Speisekarte steht. Dina und Tamatem halten sie nicht auf, sondern gehen ihr nach.

## Vorschlag, in dieser Reihenfolge

1. **Kamin:** Der Weihnachtsmann steckt seit Dienstag fest und hat deshalb als Einziger ein perfektes Alibi. Das Paket mit der Gans steckt unter ihm und kommt erst weiter, wenn er draußen ist. **Nächster Schritt.**
2. **Finale:** Schlittenfahrt durch alle Kugeln. Danach hängt man die Beweise als Schmuck an den Baum; nur eine schlüssige Kette bringt ihn zum Leuchten.
3. **Auflösung:** Gans Gudrun steht auf der Speisekarte und brauchte den Stern als Navigationslicht für die Flucht. Antworten aus dem Duell überführen sie („Die hält bis Ostern“). Man entscheidet, wie es mit ihr weitergeht. Der 24. ist dann vorbei; Dina kennt den Ausweg: Koptisches Weihnachten ist am 7. Januar. Für Elke & Thomas braucht dieser Ausweg eine eigene Herleitung, etwa über den König, der „zwei Wochen zu früh“ ist.

Die neuen Kugeln liegen erzählerisch zwischen der Geschenkefabrik und dem Finale.

Eingelöst: der Paketschein. Aus Kanzlei und Fabrik offen und später einzulösen: das Versprechen „Dann sorgen wir dafür, dass es stimmt“ (die Gans soll davonkommen); die Butter „Eilig. Für den Kamin“ in der Schublade (passt zum Kamin-Level); der Mann im Kamin hängt seit dem Abheben des Dachs halb im Freien; alle Kamine sind laut ihm ein einziger, sehr langer; seit der Fabrik steht er auf dem Kopf der Gans; das Etikett „Süden, heute Nacht, Stehlampe“ klebt, der Stern leuchtet noch im Paket.

## Durchgehende Gags

- Der Weihnachtsmann steckt in jeder Kugel in einem anderen Kamin. Niemand fragt.
- Wachtmeister Rentier trägt in jeder Szene einen Verband mehr (Kanzlei: Armschlinge; Fabrik: Paketband mit dem Schild „Zerbrechlich“, höchstens acht).
- Gudrun steht in jeder Kugel im Hintergrund, zunehmend schlecht verkleidet (Kanzlei: Statue der Gerechtigkeit, Fabrik: Paket mit Füßen).
- Schütteln verändert jede Szene.

## Technische Leitplanken

- Zwei Besetzungen aus denselben Quellen: Dina & Tamatem (drei Sprachen) und Elke & Thomas (nur Deutsch). In Texten nie „Dina“ oder „Tamatem“ fest schreiben, sondern die Namen aus `cast.js` einsetzen; Figuren in Szenen über `A.lead()` und `A.partner()` holen; keine Pointe auf Alter oder Aussehen der beiden bauen.
- Neue Szenen bekommen eine eigene Datei nach dem Muster von `office.js` oder `factory.js`, werden in `scenes.js` eingetragen und haben ein `space` mit allen Hindernissen; Figuren bewegen sich nur über `S.go` und `moveAll`. Stürze plant `tumbleAll` in `nav.js` für alle Figuren gemeinsam, damit niemand in einer Wand oder in einer anderen Figur liegt. `tests/wege.test.mjs` um die neue Kugel erweitern.
- Jeder gesammelte Beweis muss später gebraucht werden. Der Zustand eines Rätsels ist am Bild ablesbar.
- Spielstandschlüssel `wer-hat-weihnachten-geschuettelt-v1`, bei Elke & Thomas `wer-hat-weihnachten-geschuettelt-elke-thomas-v1`: Wer das jeweilige Ende erreicht hat (`scene: 'end'`), muss ohne Neustart weiterspielen können. Aktuell gilt Fassung 4; `migrate()` übernimmt Fassung 1 bis 3. Ein Ende aus Fassung 3 führt in die Geschenkefabrik, eines aus Fassung 1 oder 2 in die Kanzlei. Ein Ende aus Fassung 4 liegt nach der Fabrik und muss in den Kamin führen. Weitere Migrationen ausdrücklich umsetzen und testen. Neben dem laufenden Stand gibt es den weitesten Stand (`-weit`), der durch dieselbe `migrate()` läuft.
- Jede neue Kugel in `GLOBES`, `reach()` und `enter()` in `state.js` eintragen und `p_<Name>` in `copy.js` anlegen, damit sie unter „Schneekugel aussuchen“ erscheint.
- Gespräche laufen nur über die Knöpfe „Zurück“ und „Weiter“. Regieanweisungen (`'@'`) dürfen beim Zurückblättern nicht noch einmal nötig sein.
- Alles bleibt in einer Datei ohne Netzwerkzugriffe. Schütteln immer auch als Knopf.
- Höchstens fünf Antworten gleichzeitig, sonst wird es bei 320 px Breite zu eng.
