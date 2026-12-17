# Siles Empire – PC-Fassung (Windows)

> **Für Claude (beide Accounts):** Regeln, Entwicklungsstand und „Zuletzt gemacht“ stehen in [../WICHTIG.md](../WICHTIG.md).

Seit 17.12.2026 liegt die PC-Fassung **hier im Spiel-Repo** (vorher eigenes Repo SilesEmpireDesktop – wird gelöscht).

- **Automatisch:** Bei jeder Änderung am Spiel baut GitHub den neuen Windows-Installer (`.github/workflows/pc-fassung.yml`). **Gleiche Version wie das Spiel** (VER in index.html) – nichts extra eintragen.
- **Herunterladen:** auf der Repo-Seite rechts unter **Releases** → **alle Dateien** („Siles.Empire.Setup.exe“ und „Siles.Empire.Setup-1.bin“, „-2.bin“ …) in **denselben Ordner** laden, dann die .exe starten. Es gibt immer nur das neueste Release – ältere werden beim Bauen gelöscht.
- **3D-Modelle (FULL HD):** alle Originale 1:1 aus dem Backup Silescrow/Siles-Empire „03. 3D Modelle“ (Liste `hd_map.txt`, `hd_holen.py`), jede GLB wird geprüft (`glb_pruefen.py`). Das Handy lädt sie nie.
- **Texturen** höchstens 2048; Zielgeräte ab 4 GB Videospeicher, 16 GB Arbeitsspeicher.
- **Symbol:** goldenes „S“ mit Lorbeerkranz (`installer/icon.ico`). Installationsfenster: Inno Setup (`installer/setup.iss`), 10 Sprachen.

## Ordner nach der Installation (wie bei großen Studios)
```
Siles Empire\
├── Siles Empire.exe      Spiel starten
├── Data\
│   ├── Core.pak          Spielcode, Texte, Töne
│   ├── StoneAge.pak      Modelle + Bilder Steinzeit
│   ├── Antiquity.pak     Modelle Antike (später je Epoche eine .pak)
│   ├── HD_StoneAge.pak   Original-3D-Modelle Steinzeit 1:1
│   └── HD_Antiquity.pak  Original-3D-Modelle Antike 1:1
├── Mods\                 eigene Dateien – haben Vorrang vor den .pak (z. B. Mods\models\wolf.glb)
├── Saves\
├── Screenshots\
├── resources\app.asar    Startprogramm (verpackt)
└── unins000.exe          Deinstallieren
```
**Echtheits-Prüfung:** Ist Core.pak verändert oder liegt etwas in Mods\, läuft der Einzelspieler weiter – Online bleibt gesperrt.
**Bauen:** `scripts_pak.js` packt beim GitHub-Bau alles in die .pak-Dateien.
