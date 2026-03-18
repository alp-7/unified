# Auftrag: Zwei Prototypen zu einem einheitlichen FIBS-Portal zusammenführen

## Ausgangslage

Es gibt zwei getrennte HTML-Prototypen, die zu einem einzigen Portal verschmolzen werden sollen:

1. **FIBS (Fortbildungsportal):** `/Users/haeusslerb/Desktop/Skripte etc/FIBS/` — lies ALLE Dateien im Ordner (index.html, script.js, styles.css, themes.js, ggf. weitere). Das ist die Design-Referenz und der Ausgangspunkt.
2. **Mediathek:** `/Users/haeusslerb/Desktop/Skripte etc/mediathek/mediathek-v1.html` (Single-File mit inline CSS/JS). Enthält umfangreiche Demodaten (MEDIA-Array mit ~70 Einträgen, Themen, Schwerpunkte, Fokus-Themen) — diese Daten müssen vollständig übernommen werden.

Lies ALLE Dateien beider Prototypen vollständig, bevor du anfängst.

## Design-Vorgabe

**FIBS ist der Ausgangspunkt und die Design-Referenz.** Das bestehende FIBS-Design (Hero mit Video, Highlights-Cards, Themenwelten, Suchbereich) bleibt erhalten. Die Mediathek-Inhalte (Medien-Cards, Filter, Detail-Overlay) werden in dieses Design integriert und an den FIBS-Stil angepasst.

**KRITISCH: Jedes noch so kleine Design-Detail muss exakt übernommen werden** — Margins, Paddings, Border-Radii, Schatten, Font-Sizes, Farben, Hover-Effekte, Transitions. Daran wird die Qualität gemessen. Wenn du unsicher bist, ob du bei einer Auftrennung in mehrere Dateien alle Details korrekt überträgst, bleib beim Monolithen.

## Dateistruktur

Du darfst sinnvoll in mehrere Dateien aufteilen (z.B. HTML, CSS, JS, Daten). Aber NUR wenn du garantieren kannst, dass **kein einziges Design-Detail** verloren geht. Im Zweifel: eine große Datei ist besser als eine schöne Struktur mit fehlenden Styles.

Speichere alles unter: `/Users/haeusslerb/Desktop/Skripte etc/FIBS-unified/`

## Konzept: Ein Portal, eine Suche, ein Themenbaum, zwei Ergebnistypen

### Startseite (basierend auf FIBS)
- Video-Hero-Section aus FIBS übernehmen (exakt wie im Original)
- "Aktuelle Highlights" — Karten-Reihe aus FIBS übernehmen. Diese können sowohl Fortbildungen als auch Medien bewerben
- Suchbereich aus FIBS übernehmen, ABER erweitert (siehe unten)
- Themenwelten aus FIBS übernehmen
- Login/Auth-System aus FIBS übernehmen (localStorage, test/test)
- Footer aus FIBS übernehmen

### Erweiterte Suche
- Die bestehende FIBS-Suche wird erweitert
- Der Format-Toggle `ONLINE | ALLE | PRÄSENZ` wird ersetzt durch einen **Inhaltstyp-Toggle**: `FORTBILDUNGEN | ALLES | MEDIEN`
  - Bei "Fortbildungen": Subfilter Online/Präsenz verfügbar
  - Bei "Medien": Subfilter Video/PDF/Audio/H5P verfügbar (Filterlogik aus Mediathek übernehmen)
  - Bei "Alles": Ergebnisse gruppiert (Fortbildungen und Medien mit Typ-Badge)
- Weitere Filter: Schulart, Themenbereich, Anbieter (bei Fortbildungen), Lizenz (bei Medien)
- **KEIN** DigCompEdu-Filter

### Themenwelten (das Herzstück)
- Themenstruktur aus der Mediathek übernehmen: Fächer-Gruppen (Sprachen, MINT, Gesellschaft, Musische Fächer, Ethik & Religion, Sport) + Schwerpunktprogramm + Fokus-Themen
- Die Darstellung der Themen-Cards im FIBS-Stil beibehalten
- Beim Klick auf ein Thema → **Themenseite**, die BEIDES zeigt:
  - Abschnitt "Kommende Fortbildungen" (buchbar, mit Termin, Format-Badge)
  - Abschnitt "Materialien & Medien" (Media-Cards im Mediathek-Stil, mit Thumbnail, Typ-Badge, Duration, Lizenz)
- Als Orientierung für den Aufbau einer Themenseite: https://fibs.alp.dillingen.de/themenseiten/musik/startseite — nutze diese URL als Beispiel-Link für ALLE Themen (es ist nur ein Prototyp)
- Filterleiste auf der Themenseite passt sich kontextabhängig an

### Mediathek-Integration
- Die Media-Cards aus der Mediathek (card-thumb, card-badge, card-duration, card-body, card-meta, license-badge) werden ins FIBS-Design übernommen — **mit exakt denselben Styles** (Schatten, Border-Radius, Hover-Transform, etc.)
- Das Detail-Overlay der Mediathek (detail-overlay, detail-panel, detail-player, detail-info, detail-tags) wird übernommen
- Die gesamten Demodaten (MEDIA-Array, THEMEN, SCHWERPUNKTE, FOKUS, ALLE_FAECHER, STATIC_FILTERS) werden vollständig übernommen
- Die Filter-Logik der Mediathek (Filter-Dropdowns, Chips, Ergebniszähler) wird für den Medien-Bereich übernommen

### Fortbildungsdaten
Erstelle Beispiel-Fortbildungsdaten als JS-Array (analog zum MEDIA-Array). Circa 15-20 Einträge mit Feldern: id, title, description, date, format (online/praesenz/hybrid), themen (passend zu den Themen-IDs der Mediathek), schularten, anbieter, thumbnail. Verteile sie auf verschiedene Themen.

### Login
- Login-System aus FIBS übernehmen (Modal, localStorage, test/test)
- Floating Profile-Button, "Meine Kurse"-Link
- Nicht eingeloggte User können stöbern und Medien sehen, aber nicht buchen

## Technische Vorgaben
- Kein Build-System, keine externen Frameworks (außer Google Fonts falls nötig)
- Schlanker, funktionaler Code — kein Overengineering
- Responsive (soll auf Desktop und Tablet gut aussehen)
- FIBS-Logo SVG-URL aus dem Original übernehmen

## Zusammenfassung
Das Ergebnis ist ein FIBS-Portal das genauso aussieht wie der bestehende FIBS-Prototyp, aber erweitert um: integrierte Mediathek-Inhalte, eine universelle Suche über beides, und Themenseiten die Fortbildungen UND Medien zusammenbringen. Zwei Welten, ein Auftritt.
