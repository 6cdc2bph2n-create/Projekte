# Initiativenplanung Vertrieb

Eine Browser-App zum Erfassen von Sales-Initiativen. Sie zeigt die Initiativen als Vollbild-Präsentation und exportiert sie als PowerPoint oder PNG.

## Benutzen

Öffne `dist/Initiativenplanung.html` per Doppelklick in Chrome, Edge oder Firefox. Die App braucht keine Installation und keinen Server.

Jede Initiative hat drei Bereiche:

- **Ziel und Selektion** mit Ziel, Zielgruppe, Selektionskriterien, Kundenanzahl und Ertragspotential.
- **Vertriebsauftrag** mit Vertriebsziel, konkreter Ansprache und Anspracheart, Verantwortlichen, Zeitraum und Erfolgskriterien.
- **Unterstützende Unterlagen** mit Dateien bis 15 MB, Links und einer Notiz. Angehängte Bilder können auf der Folie erscheinen.

Beträge lassen sich als `250.000`, `1,5 Mio` oder `800 Tsd` eingeben.

## Designvarianten

`dist/` enthält dieselbe App in drei Gestaltungen. `varianten/vergleich.png` zeigt sie nebeneinander.

| Datei | Gestaltung |
| --- | --- |
| `Initiativenplanung.html` | **Loom**: Ecru-Papier, Caslon-Überschriften, Indigo als Akzent und auf der Titelfolie |
| `Initiativenplanung-Specimen.html` | **Specimen**: helles Hafer-Papier, Bodoni-Didone mit starkem Strichkontrast, Doppellinien, Tinte statt Farbe auf den Knöpfen, Titelfolie in Schwarz |
| `Initiativenplanung-Manifesto.html` | **Manifesto**: dunkler Grund, Anton-Versalien, ein kräftiges Rot für Hauptaktion und Titelfolie |

Alle drei Dateien speichern im selben Browserspeicher. Initiativen, die du in einer Fassung erfasst, sind auch in den anderen sichtbar, solange alle aus demselben Ordner geöffnet werden.

## Präsentation

„Präsentation starten“ zeigt entweder die geöffnete Initiative oder alle Initiativen. Bei allen Initiativen kommt zuerst eine Übersichtstabelle mit Summen. Jede Initiative bekommt dann eine Titelfolie und je eine Folie für Ziel und Selektion und für den Vertriebsauftrag. Eine Unterlagen-Folie kommt nur hinzu, wenn Dateien, Links oder eine Notiz erfasst sind.

Tasten:

| Taste | Wirkung |
| --- | --- |
| Pfeiltasten, Leertaste, Bild auf und ab | Folie wechseln |
| Pos1, Ende | Erste oder letzte Folie |
| Esc | Präsentation beenden |

## Export

| Format | Inhalt |
| --- | --- |
| PowerPoint (.pptx) | Bearbeitbarer Text in Georgia und Calibri, 16:9 |
| Folien als Bilder (.png) | 1920 × 1080 je Folie; mehrere Folien kommen als ZIP |
| Daten sichern (.json) | Alle Initiativen mit Anhängen, um sie weiterzugeben oder zu sichern |

Mit „Gesicherte Daten laden“ übernimmst du eine solche Sicherung.

## Wo die Daten liegen

Die Daten liegen nur im Browser auf diesem Rechner (IndexedDB). Ein anderer Browser oder ein anderer Rechner sieht sie nicht. Wenn du die Browserdaten löschst, sind sie weg. Sichere sie deshalb regelmäßig über „Daten sichern“.

Die Schriften kommen von Google Fonts. Ohne Internet nutzt die App Georgia und die Systemschrift. Alles andere, die Exporte eingeschlossen, funktioniert auch offline.

## Entwickeln

`index.html`, `app.css` und `app.js` sind die Quellen. `tokens.css` und `base.css` kommen aus dem Hallmark-Theme Loom. Nach jeder Änderung baust du die Einzeldatei mit

```
node build.mjs
```

neu; das erzeugt alle drei Fassungen. Die Varianten überschreiben nur Tokens und einzelne Regeln (`varianten/*.css`). Mitgeliefert in `vendor/` (alle MIT-lizenziert): PptxGenJS 3.12, html-to-image 1.11 und JSZip 3.10.
