# Plan für die weiteren Kugeln

Stand 26. Dezember 2026. Der Nutzer hat das Gesamtkonzept und den Prototyp gelobt. Alles unter „Vorschlag“ ist noch nicht einzeln abgenommen.

## Fertig

Dorfplatz, Verhör des Schneemanns, Höflichkeitsduell mit Tante Nussknacker, eigene Beweiswahl und Flucht der Gans. Danach die Lebkuchen-Kanzlei (Dach abheben, Krümel verraten Lügen, Schublade finden, Arm ankleben). Danach die Geschenkefabrik (Paketturm umschütteln, Kettenreaktion aus Rampe, Feder und Band bauen, Etikett nach dem Paketschein stempeln, Licht ausschalten). Danach der Kamin (Ruß abschütteln, Butter aus der Kanzlei an der Verhörlampe weich machen, die Tatnacht mit vier Trittsteinen ordnen, Schneedeckel sprengen). Danach die Schlittenfahrt (Halteverbot freischütteln, damit der Wachtmeister den Schlitten im Dienst abschleppt; dann über das vereiste Tal durch alle früheren Orte rutschen, der Stern zeigt das nächste Ziel). Danach das Finale: Heiligabend am Baum (acht Beweise an vier Zweige hängen, den Finger am Himmel erkennen, den Mond bis nach Mitternacht ziehen, den Stern zurückbringen, über Gudruns Zukunft entscheiden) und das Fest mit drei eigenen Enden. **Das Spiel ist damit vollständig.**

## Vorschlag

Keine weitere Kugel geplant. Denkbar, aber nicht beauftragt: Schütteln per Bewegungssensor, Sprachaufnahmen. Vor dem Verschenken zählt mehr: einmal auf einem echten iPhone spielen, den Ton anhören, die arabischen und englischen Texte muttersprachlich lesen lassen.

Eingelöst: der Paketschein; im Kamin die Butter „Eilig. Für den Kamin“, der Mann im Kamin, das Alibi, der eine lange Kamin und die Spuren mit nur einer Richtung; in der Schlittenfahrt das leere Geschirr, der Sack im Kamin, der Tee bei der Tante durch die Tür, der König ohne Stern, das falsch geparkte Kamel und das Etikett „Süden, heute Nacht, Stehlampe“ (der Schichtleiter prüft es).

Im Finale eingelöst: das Versprechen an Gudrun; das geschlossene Paket; der Ersatzwichtel auf der Spitze; das Beben, das in der Liste des Wachtmeisters fehlt; die acht Beweise; „heute Gans“; der König, der zwei Wochen zu früh ist; die Tante, die für zwei deckt; der April des Schneemanns; die Geschenke im Sack; der Vierundzwanzigste, der fast vorbei ist (Dina & Tamatem: 7. Januar in Ägypten; Elke & Thomas: der König kommt erst am 6. Januar, also ist es für Weihnachten nicht zu spät). Geschüttelt hat, wer vor der Kugel sitzt. „Hier ist niemand!“ bleibt mit Absicht ungeklärt, bekommt aber Kuchen.

## Durchgehende Gags

- Der Weihnachtsmann steckt in jeder Kugel in einem anderen Kamin. Niemand fragt. Im Kamin eingelöst; danach ist er frei, der Gag ist zu Ende.
- Wachtmeister Rentier trägt in jeder Szene einen Verband mehr (Kanzlei: Armschlinge; Fabrik: Paketband mit dem Schild „Zerbrechlich“, Kamin: Ohr verbunden und Geweih am Kochlöffel geschient, Schlittenfahrt: verbundene Hand; Heiligabend: die Mütze, höchstens elf). Eingelöst: Beim Fest ist er gesund, die Verbände hängen als Girlande am Baum.
- Gudrun steht in jeder Kugel im Hintergrund, zunehmend schlecht verkleidet (Kanzlei: Statue der Gerechtigkeit, Fabrik: Paket mit Füßen, Kamin: „Fußboden“, Schlittenfahrt: Paket mit Zierring und Kennzeichen als Scheinwerfer; Heiligabend: Geschenk mit Schleife). Eingelöst: Sie kommt freiwillig heraus und muss sich nicht mehr verkleiden.
- Schütteln verändert jede Szene.

## Technische Leitplanken

- Zwei Besetzungen aus denselben Quellen: Dina & Tamatem (drei Sprachen) und Elke & Thomas (nur Deutsch). In Texten nie „Dina“ oder „Tamatem“ fest schreiben, sondern die Namen aus `cast.js` einsetzen; Figuren in Szenen über `A.lead()` und `A.partner()` holen; keine Pointe auf Alter oder Aussehen der beiden bauen.
- Neue Szenen bekommen eine eigene Datei nach dem Muster von `office.js`, `factory.js`, `chimney.js` oder `sleigh.js`, werden in `scenes.js` eingetragen und haben ein `space` mit allen Hindernissen; Figuren bewegen sich nur über `S.go` und `moveAll`. Stürze plant `tumbleAll` in `nav.js` für alle Figuren gemeinsam, damit niemand in einer Wand oder in einer anderen Figur liegt. `tests/wege.test.mjs` um die neue Kugel erweitern.
- Jeder gesammelte Beweis muss später gebraucht werden. Der Zustand eines Rätsels ist am Bild ablesbar.
- Spielstandschlüssel `wer-hat-weihnachten-geschuettelt-v1`, bei Elke & Thomas `wer-hat-weihnachten-geschuettelt-elke-thomas-v1`: Wer das jeweilige Ende erreicht hat (`scene: 'end'`), muss ohne Neustart weiterspielen können. Aktuell gilt Fassung 7; `migrate()` übernimmt Fassung 1 bis 6. Ein Ende aus Fassung 6 führt zum Heiligabend, eines aus Fassung 5 führt auf das Dach zum Schlitten, eines aus Fassung 4 in den Kamin, eines aus Fassung 3 in die Geschenkefabrik, eines aus Fassung 1 oder 2 in die Kanzlei. Weitere Migrationen ausdrücklich umsetzen und testen. Neben dem laufenden Stand gibt es den weitesten Stand (`-weit`), der durch dieselbe `migrate()` läuft.
- Jede neue Kugel in `GLOBES`, `reach()` und `enter()` in `state.js` eintragen und `p_<Name>` in `copy.js` anlegen, damit sie unter „Schneekugel aussuchen“ erscheint.
- Gespräche laufen nur über die Knöpfe „Zurück“ und „Weiter“. Regieanweisungen (`'@'`) dürfen beim Zurückblättern nicht noch einmal nötig sein.
- In `state.js` heißt die Beweiswahl `finale`, das eigentliche Finale `eve` und das Fest `feast`. `feast` steht nicht unter „Schneekugel aussuchen“, es gehört zu `eve`.
- Alles bleibt in einer Datei ohne Netzwerkzugriffe. Schütteln immer auch als Knopf.
- Höchstens fünf Antworten gleichzeitig, sonst wird es bei 320 px Breite zu eng.
