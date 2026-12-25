# Plan für die weiteren Kugeln

Stand 25. Dezember 2026. Der Nutzer hat das Gesamtkonzept und den Prototyp gelobt. Alles unter „Vorschlag“ ist noch nicht einzeln abgenommen.

## Fertig

Dorfplatz, Verhör des Schneemanns, Höflichkeitsduell mit Tante Nussknacker, eigene Beweiswahl und Flucht der Gans. Danach die Lebkuchen-Kanzlei (Dach abheben, Krümel verraten Lügen, Schublade finden, Arm ankleben). Danach die Geschenkefabrik (Paketturm umschütteln, Kettenreaktion aus Rampe, Feder und Band bauen, Etikett nach dem Paketschein stempeln, Licht ausschalten). Danach der Kamin (Ruß abschütteln, Butter aus der Kanzlei an der Verhörlampe weich machen, die Tatnacht mit vier Trittsteinen ordnen, Schneedeckel sprengen). Neues offenes Ende: Weihnachtsmann und Paket sitzen im Schlitten auf dem Dach, der Weg nach Süden ist frei, es fehlt nur jemand, der zieht. Die Verdächtige hat Angst, weil heute Gans auf der Speisekarte steht. Dina und Tamatem halten sie nicht auf, sondern gehen ihr nach.

## Vorschlag, in dieser Reihenfolge

1. **Schlittenfahrt** durch alle Kugeln, nach Süden: Fabrik, Kanzlei, Tante, Verhörraum, Dorfplatz (Reihenfolge laut Weihnachtsmann). Dem Schlitten fehlt das Rentier, der Wachtmeister ist angeblich schon Rentner. Der Stern zeigt den Weg. **Nächster Schritt.**
2. **Finale:** Man hängt die Beweise als Schmuck an den Baum; nur eine schlüssige Kette bringt ihn zum Leuchten.
3. **Auflösung:** Gans Gudrun steht auf der Speisekarte und brauchte den Stern als Navigationslicht für die Flucht. Gestohlen hat sie ihn nicht, er lag nach einem Beben schon im Schnee. Offen ist, wer in der Nacht davor geschüttelt hat. Antworten aus dem Duell überführen sie („Die hält bis Ostern“). Man entscheidet, wie es mit ihr weitergeht. Der 24. ist dann vorbei; Dina kennt den Ausweg: Koptisches Weihnachten ist am 7. Januar. Für Elke & Thomas braucht dieser Ausweg eine eigene Herleitung, etwa über den König, der „zwei Wochen zu früh“ ist.

Alles Weitere liegt erzählerisch nach dem Kamin.

Eingelöst: der Paketschein; im Kamin die Butter „Eilig. Für den Kamin“, der Mann im Kamin, das Alibi, der eine lange Kamin und die Spuren mit nur einer Richtung.

Offen und später einzulösen: das Versprechen „Dann sorgen wir dafür, dass es stimmt“ (die Gans soll davonkommen); das Etikett „Süden, heute Nacht, Stehlampe“ klebt, der Stern leuchtet noch im Paket und das Paket bleibt zu; das erste Beben in der Nacht zu Heiligabend, das in der Liste des Wachtmeisters fehlt (dort beginnt Nummer 1 erst heute): Wer hat geschüttelt?; das leere Geschirr am Schlitten; das Versprechen, bei der Tante zum Tee durch die Tür zu kommen; der Sack mit den Geschenken liegt noch unten im Kamin; der Beweis „Zeuge im Kamin“ muss im Finale gebraucht werden.

## Durchgehende Gags

- Der Weihnachtsmann steckt in jeder Kugel in einem anderen Kamin. Niemand fragt. Im Kamin eingelöst; danach ist er frei, der Gag ist zu Ende.
- Wachtmeister Rentier trägt in jeder Szene einen Verband mehr (Kanzlei: Armschlinge; Fabrik: Paketband mit dem Schild „Zerbrechlich“, Kamin: Ohr verbunden und Geweih am Kochlöffel geschient, höchstens neun).
- Gudrun steht in jeder Kugel im Hintergrund, zunehmend schlecht verkleidet (Kanzlei: Statue der Gerechtigkeit, Fabrik: Paket mit Füßen, Kamin: „Fußboden“).
- Schütteln verändert jede Szene.

## Technische Leitplanken

- Zwei Besetzungen aus denselben Quellen: Dina & Tamatem (drei Sprachen) und Elke & Thomas (nur Deutsch). In Texten nie „Dina“ oder „Tamatem“ fest schreiben, sondern die Namen aus `cast.js` einsetzen; Figuren in Szenen über `A.lead()` und `A.partner()` holen; keine Pointe auf Alter oder Aussehen der beiden bauen.
- Neue Szenen bekommen eine eigene Datei nach dem Muster von `office.js`, `factory.js` oder `chimney.js`, werden in `scenes.js` eingetragen und haben ein `space` mit allen Hindernissen; Figuren bewegen sich nur über `S.go` und `moveAll`. Stürze plant `tumbleAll` in `nav.js` für alle Figuren gemeinsam, damit niemand in einer Wand oder in einer anderen Figur liegt. `tests/wege.test.mjs` um die neue Kugel erweitern.
- Jeder gesammelte Beweis muss später gebraucht werden. Der Zustand eines Rätsels ist am Bild ablesbar.
- Spielstandschlüssel `wer-hat-weihnachten-geschuettelt-v1`, bei Elke & Thomas `wer-hat-weihnachten-geschuettelt-elke-thomas-v1`: Wer das jeweilige Ende erreicht hat (`scene: 'end'`), muss ohne Neustart weiterspielen können. Aktuell gilt Fassung 5; `migrate()` übernimmt Fassung 1 bis 4. Ein Ende aus Fassung 4 führt in den Kamin, eines aus Fassung 3 in die Geschenkefabrik, eines aus Fassung 1 oder 2 in die Kanzlei. Ein Ende aus Fassung 5 liegt nach dem Kamin und muss in die Schlittenfahrt führen. Weitere Migrationen ausdrücklich umsetzen und testen. Neben dem laufenden Stand gibt es den weitesten Stand (`-weit`), der durch dieselbe `migrate()` läuft.
- Jede neue Kugel in `GLOBES`, `reach()` und `enter()` in `state.js` eintragen und `p_<Name>` in `copy.js` anlegen, damit sie unter „Schneekugel aussuchen“ erscheint.
- Gespräche laufen nur über die Knöpfe „Zurück“ und „Weiter“. Regieanweisungen (`'@'`) dürfen beim Zurückblättern nicht noch einmal nötig sein.
- Alles bleibt in einer Datei ohne Netzwerkzugriffe. Schütteln immer auch als Knopf.
- Höchstens fünf Antworten gleichzeitig, sonst wird es bei 320 px Breite zu eng.
