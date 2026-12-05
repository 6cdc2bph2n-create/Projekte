# Initiativenplanung — jede Initiative auf einem Bogen

**Governing idea.** Die Initiativenplanung bringt jede Vertriebsinitiative in dasselbe Format und macht daraus ohne zweite Pflege eine Präsentation, eine PowerPoint-Datei und eine Datensicherung.

**Audience and occasion.** Vertriebsleitung und Teamleitungen, die entscheiden, ob ihre Teams Initiativen künftig in der App erfassen. Danach erfasst jede Teamleitung ihre nächste Initiative selbst.

## Narrative spine

Erst das Format: drei Bereiche, die jede Initiative gleich beantworten (wen, wie, womit). Dann was aus dem Format folgt: eine Präsentation und drei Exporte aus demselben Datenstand. Dann was der Einsatz kostet: nichts zu installieren, aber die Daten liegen nur im Browser und müssen gesichert werden. Der Schluss bittet um eine Handlung: die nächste Initiative in der App erfassen.

## Requirements

| Section | Content |
| :--- | :--- |
| **Role** | Die Person, die die App gebaut hat und sie dem Vertrieb vorstellt. |
| **Context** | Die App liegt fertig in `initiativen/` (Quellen, `dist/` mit drei Gestaltungen). Die Fakten stammen aus README und Quelltext. |
| **Goal** | Die Teamleitungen verlassen den Termin bereit, ihre nächste Initiative in der App zu erfassen. |
| **Requirements** | Das Publikum versteht die drei Bereiche, weiß, dass die Präsentation aus den Daten entsteht, und kennt die eine Pflicht: regelmäßig sichern. |
| **Format** | Eine HTML-Datei, 10 Folien, Deutsch, Anrede „du“ (wie die README), respektvoll, positiv, professionell. |
| **Resources** | `initiativen/README.md`, `initiativen/app.js`, `initiativen/index.html`. |

## Selections

| Layer | This deck uses | Catalogue |
| :--- | :--- | :--- |
| Archetypes | A-11, A-10, A-08, A-07, A-03, A-12, A-14 | DESIGN-SYSTEM §3.2 |
| Disclosure | Tier two nur dort, wo das Gesicht eine Frage aufwirft: die sieben Ansprachearten (`instances`), die Regel für die Unterlagen-Folie (`condition`), die drei Gestaltungen (`instances`), was beim Löschen der Browserdaten verloren geht (`scope`). | DESIGN-SYSTEM §5.3 |
| Motion | Rise beim Eintritt (Reihenfolge der Bereiche bzw. Schritte); Current auf den Pfeilen der Ablaufdiagramme (Datenfluss vom Bogen zur Folie); Pulse-once auf der einen Zahl von Folie 8. | DESIGN-SYSTEM §5.2 |
| Visuals | Inline-SVG: Bereichsdiagramm (Bogen → drei Bereiche), Ablauf Selektion → Ertrag, Vorher/Nachher einer Folie, Ablauf Bogen → Folien, Verzweigung Datenstand → drei Exporte. Keine Diagramme mit Messdaten. | DESIGN-SYSTEM §4 |

## Quality bar — additions only

Jede Aussage über die App muss im Quelltext oder in der README nachprüfbar sein. Keine Nutzungszahlen, keine Zeitersparnis, keine Erträge: die App liefert dazu keine Daten, also behauptet das Deck nichts davon.

## Sources and the figure ledger

Quellen liegen in `/home/user/Projekte/initiativen/`.

| Slug | Source | What it carries |
| :--- | :--- | :--- |
| readme | README Initiativenplanung | Bereiche, Präsentation, Tasten, Exporte, Datenhaltung, Gestaltungen |
| app | Quelltext app.js | Dateigrenze, Ansprachearten, Folienaufbau, Exportmaße |
| index | Oberfläche index.html | Feldnamen und Hilfetexte des Erfassungsbogens |

| Figure | Value | Origin | Used on |
| :--- | :--- | :--- | :--- |
| Bereiche je Initiative | 3 | readme | 2 |
| Felder in Ziel und Selektion | 5 | readme, index | 3 |
| Ansprachearten | 7 | app (`ARTEN`) | 4 |
| Dateigröße je Anhang | bis 15 MB | readme, app (`MAX_FILE`) | 5 |
| Folien je Initiative | 3, plus 1 bei Unterlagen | readme, app (`buildSlides`) | 6 |
| Initiativen je Übersichtsseite | 8 | app (`buildSlides`) | 6 |
| Exportformate | 3 (.pptx, .png, .json) | readme | 7 |
| PNG-Größe | 1920 × 1080 | readme, app (`renderToPng`) | 7 |
| PowerPoint-Format | 16:9 | readme, app (`LAYOUT_WIDE`) | 7 |
| Gestaltungen | 3 | readme | 8 |
| Installationen / Server | 0 | readme | 8 |

*Ledger drafted from the outline; to be re-swept from the built deck (L-62).*

## Outline

| # | Archetype | Title — a claim, not a topic | Bottom line |
| :-- | :--- | :--- | :--- |
| 1 | A-11 Manifesto Line | Jede Initiative auf einem Bogen | Die Initiativenplanung erfasst, präsentiert und exportiert Vertriebsinitiativen in einer einzigen Datei. |
| 2 | A-10 Architecture View | Drei Bereiche tragen jede Initiative | Der Bogen stellt jeder Initiative dieselben drei Fragen: wen, wie und womit. |
| 3 | A-08 Process / Flow | Das Potential folgt aus der Selektion | Das Ertragspotential steht am Ende einer nachvollziehbaren Kette von Ziel, Zielgruppe, Kriterien und Kundenanzahl. |
| 4 | A-10 Architecture View | Der Bogen fragt nach Verantwortlichen | Der Vertriebsauftrag hat feste Felder für Verantwortliche, Zeitraum, Anspracheart und Erfolgskriterium. |
| 5 | A-07 Before / After | Unterlagen gehen mit auf die Folie | Angehängte Bilder erscheinen auf Wunsch direkt auf der Präsentationsfolie. |
| 6 | A-08 Process / Flow | Aus dem Bogen wird die Präsentation | Die Präsentation entsteht aus den erfassten Daten, ohne dass jemand Folien pflegt. |
| 7 | A-10 Architecture View | Ein Datenstand, drei Exporte | PowerPoint, Bilder und Datensicherung kommen aus demselben Datenstand. |
| 8 | A-03 Single Number | Null Installation, null Server | Die App ist eine HTML-Datei und startet per Doppelklick in Chrome, Edge oder Firefox. |
| 9 | A-12 Uncomfortable Truth | Die Daten liegen nur hier | Die Daten liegen nur im Browser dieses Rechners und müssen regelmäßig über „Daten sichern“ gesichert werden. |
| 10 | A-14 Verdict / Close | Die nächste Initiative kommt hierher | Erfasse deine nächste Vertriebsinitiative in der Initiativenplanung. |

*Outline signed off 2026-12-05 by the owner, with one change: the deck addresses the audience as „du“.*

*Slides 2 and 4 reworded after the specification review (SR-01, SR-02): the app does not enforce any field but the name, so the bottom lines say what the form asks, not what every initiative contains.*
