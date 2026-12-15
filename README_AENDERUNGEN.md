# Siles Empire – Änderungen (jetzt alles in V1.0 vom 13.12.2026 enthalten)

Diese Datei fasst alle Änderungen zusammen, die in dieser Sitzung gemacht wurden.
Die Zip `SilesEmpire_V1_4_komplett.zip` enthält den Stand von allen Änderungen. Diese Datei liegt im Spielordner.

**Wichtig zur Versionsnummer:** Die angezeigte Nummer (Menü) und die interne Build-Nummer
(`v.txt`, `CUR_VER`) sind zwei verschiedene Dinge. Die angezeigte Nummer wurde mehrfach
zurückgestellt (auf 1.0, 1.4). Die Build-Nummer steigt immer weiter (aktuell 152),
damit Updates bei Geräten mit älterer Version erkannt werden. Nicht die Anzeige,
sondern die Build-Nummer entscheidet über das Update.

## 1. Eroberung: alle Einheiten und Gebäude müssen weg (V1.3)

- **Vorher:** Ohne Stadtzentrum und ohne Kriegerhütte war ein Volk sofort erobert, auch wenn
  Häuser oder Lager noch standen (`surrenderTick()` in `game.js`).
- **Jetzt:** Ein Volk ist erst besiegt, wenn es keine Einheiten und keine Gebäude mehr hat.
  Mauern, Tore, Fackeln und Wege zählen nicht. Bleiben nur diese übrig, verschwinden sie.
- **Bürger zählen jetzt mit.** Vorher zählten nur Krieger (`has()` in `checkEnd()`).
- **KI:** Die KI kapituliert nicht mehr nur, weil ihr Stadtzentrum beschädigt ist. Der
  Kurzweg dafür wurde entfernt.

## 2. Entdeckung und leere Vorkommen (V1.5 Build 115 bis 127)

- **Entdeckung durch Bürger oder Krieger:** Keine Rückfrage mehr, nur noch eine kurze
  Meldung wie „Steinfelsen entdeckt“ (`discovered()`).
- **Suchtrupp findet etwas:** Nur noch eine kurze Meldung, die Leute warten am Fundort
  (`prospectFound()`).
- **Steinbruch oder Mine leer, kein bekanntes Vorkommen in der Nähe:** Einmal die Frage
  „Sollen wir danach suchen?“ mit „Ja, suchen“ und „Nein“. Bei „Nein“ warten die Leute
  (Funktion `startSearch` im Abschnitt „nur einmal fragen“).

**Offen:** Dieser Fragetext gibt es nur auf Deutsch. Der Spielplan verlangt alle 10 Sprachen.

## 3. Oberste Leiste im Spiel (V1.6 bis V1.12)

- **V1.6:** Die Leiste darf in mehrere Zeilen umbrechen. Wetter und Uhrzeit stehen in einer
  eigenen Zeile (`#topbar .age`).
- **V1.7:** Die drei Knöpfe rechts (Forschung, Diplomatie, Einstellungen) stehen in einer
  Reihe. Darunter sind Epoche und Wetter mittig gruppiert (`.tright`, `.hrow`). Die
  FPS-Anzeige steht unten rechts.
- **V1.8:** Bürger und Krieger (`#kinds`) rutschen nach unten, damit sie die Rohstoffe nicht
  überdecken. Der Abstand zwischen Knöpfen und Wetter beträgt 10 Pixel.
- **V1.9 bis V1.11:** Die Rohstoffe stehen ganz oben (`align-items:flex-start`). Bürger und
  Krieger stehen mit einem Abstand darunter (50 Pixel).
- **V1.12:** Die drei Knöpfe rechts haben 10 Pixel Abstand zueinander (`.hrow{gap:10px}`).

**Nicht geprüft:** Alle diese Werte sind geschätzt. Bitte auf dem Handy im Querformat
ansehen (740×360).

## 4. Angriff mit vielen Soldaten (V2.1)

- **Vorher:** Soldaten standen stehen, bis ihr Weg berechnet war, und berechneten den Weg
  alle 0,7 Sekunden neu.
- **Jetzt:** Der Weg wird nur neu berechnet, wenn sich das Ziel um mehr als 3 Meter bewegt
  hat. Wer auf seinen Weg warten muss, geht geradeaus auf das Ziel zu.
  (`cmdAttack`-Zustand `attack` in `game.js`, Variable `u.apT`.)

**Offen:** Der geradeaus-Weg kann kurz durch Mauern oder Wasser führen.

## 5. Baumenü (V2.2, Stand Build 124, danach Anzeige 1.4)

- **Zurück-Knopf:** Steht jetzt vor dem Raster, nicht mehr als Karte darin.
- **Raster:** Füllt die Fensterbreite (6 Karten pro Reihe, `minmax(0,1fr)`).
- **Karten:** Größer (80 Pixel Mindesthöhe, 12 Pixel Schrift). Die kleine Handy-Regel mit
  58 Pixeln wird im Baumenü überschrieben.

**Offen:** Das Aussehen wurde abgelehnt („sieht doof aus“). Bitte vor einer Weiterarbeit
klären, was genau stört. Die Änderung ist noch drin.

## 6. Meldungsbox (V1.5, Build 126)

- Die Meldung unten (`.toast`) steht jetzt rechts unten statt in der Mitte. Dadurch
  überdeckt sie nicht mehr die Knöpfe unten links.
- Die Breite ist begrenzt auf `100vw - 350px`.

**Offen:** Die Breite ist geschätzt.

## 7. Bauen nur im eigenen Gebiet mit Stadtzentrum (Build 128)

- Eigene Gebäude (außer Wegen, also auch Mauern, Tore, Fackeln) dürfen nur in einem Gebiet
  gesetzt werden, in dem du ein fertiges eigenes Stadtzentrum hast (`terrCheck()` in `game.js`).
- Freie Gebiete beanspruchst du weiterhin mit einem Stadtzentrum.
- Fremde Gebiete können nicht mehr bebaut werden. Die EE2-Regel mit der dreifachen Bauzeit
  ist damit praktisch überflüssig. Ihr Code wurde nicht entfernt.
- Der Hinweis „Hier brauchst du zuerst dein eigenes Stadtzentrum“ ist nur auf Deutsch.

**Offen:** Im Spiel nicht geprüft.

## 8. Versionsnummern

- Anzeige: 1.4 (Build 129). Die Anzeige bleibt auf 1.4, solange nicht anders gewünscht.
- Dateien: `version.txt` = 1.4, `v.txt` = 129, `index.html` mit `VER:'1.4'`,
  `CUR_VER='129'`, `?v=b129`.
- `CLAUDE.md`: Nur die Versionszeile wurde auf V1.3 gesetzt. Der Stand ist jetzt veraltet.

## 9. Baumenü, Sprachen, Bündnisangebot (Build 154)

**Baumenü**
- Kategorien-Reiter wie vorher (Wohnen · Wirtschaft · Militär · Wege & Licht). Jede Kategorie ist **eine Seite**:
  Wirtschaft zeigt alle 12 Gebäude auf einmal (6 pro Reihe), keine Seiten und keine Pfeile mehr (`buildMenuBody()` in `game.js`).
- Neue Gebäudebilder (deine 3 Sprite-Bilder, ausgeschnitten): `ui/bm_<gebäude>.png` (21 Stück, 256×256, transparent).
- Beschreibungstext (`.fx`) ist im Menü ausgeblendet, damit alles auf eine Seite passt.
- Offen: „Fischerhütte braucht Fallen“ (Forschung) – Spielregel, noch nicht geändert.

**Sprachen**
- Nur Deutsch ist spielbar. In den Einstellungen sind alle 10 Sprachen zu sehen, die anderen 9 sind grau.
  Antippen zeigt „Coming soon“ (Englisch) bzw. „Kommt bald · Coming soon“. Gespeicherte andere Sprachen werden auf Deutsch gesetzt.
  Zum Testen weiter: `?testlang`.

**Bündnis-/Friedensangebot (Fehler behoben)**
- Vorher: Bei „Mehr verlangen“ sagte die KI zu (z. B. 1000 Gold), beim Annehmen kam aber weniger an (gekürzt durch Vorrat/Träger), ohne Hinweis.
- Jetzt: `feasible()` in `showOffer()` prüft vorher, was die KI wirklich liefern kann (freier Vorrat, freie Träger, Floß).
  Kann sie weniger, schreibt sie: „Ich habe nur X – mehr kann ich dir nicht anbieten.“ bzw. „… mehr können meine Bürger nicht tragen.“
  Das Fenster zeigt dann genau diese Menge, und genau diese wird geschickt.
  Kann sie gar nichts schicken (z. B. keine Fischerhütte am Wasser), sagt sie das vor der Zusage und beim Annehmen mit dem echten Grund.

## 10. Baumenü-Bilder nachgeliefert (Build 155)

- Die 21 Bilder `ui/bm_<gebäude>.png` fehlten auf GitHub (im Baumenü waren leere Bild-Rahmen, 404-Fehler).
- Jetzt aus den 3 Sprite-Bildern des Nutzers ausgeschnitten (Magenta entfernt, 256×256, transparent) und hochgeladen.
  Originale im Backup: `07_Vorlagen_Bilder/Baumenue/`.
- Gesamtprüfung Build 154/155: Spiel 5 Min. mit 6 KI-Ländern ohne JS-Fehler, Speichern/Laden ok, keine ungültigen Positionen.

## Dateien, die sich geändert haben

- `game.js`: Eroberung, KI, Entdeckung, Angriff, Baumenü, Bauen im Gebiet
- `index.html`: CSS für Leiste, Karten, Meldung, Versionsanzeige
- `version.txt`, `v.txt`

## Offene Punkte

0. Bauen nur mit Stadtzentrum: Hinweistext nur deutsch, Aufruf im Spiel ungetestet.
1. Baumenü-Aussehen: unklar, was stört.
2. Neuer Fragetext nur auf Deutsch.
3. Die Warnung „nur noch deine Krieger halten dein Volk am Leben“ ist veraltet.
4. Versionsregel widerspricht sich: `PLAENE_ZUKUNFT.md` sagt +0,01, `CLAUDE.md` sagt +0,1.
5. Alle Änderungen sind nicht im Spiel getestet.
