# KI-Sichtbarkeits-Monitor

Ein selbst gehostetes GEO-Tool (Generative Engine Optimization), das misst, wie sichtbar eine
Website bzw. Marke in den Antworten von KI-Assistenten ist – ähnlich wie Sichtbarkeit.ch.

Unterstützte Anbieter: **ChatGPT (OpenAI)**, **Claude (Anthropic)**, **Gemini (Google)**.

## So funktioniert es

1. **Einrichtung** – Markenname, Domain, Aliasse und optional Konkurrenten eintragen.
   Pro Anbieter einen API-Key hinterlegen (nur die Anbieter mit Key werden abgefragt).
2. **Prompts** – Fragen definieren, die potenzielle Kund:innen einer KI stellen würden
   (z. B. *«Welcher Fotograf in Luzern ist für Porträts zu empfehlen?»*). Vorschläge sind eingebaut.
3. **Analyse** – Jedes Prompt wird an jeden aktivierten Anbieter geschickt. Die Antworten werden
   lokal ausgewertet: Wird die Marke erwähnt? Wird die Domain zitiert? An welcher Position?
4. **Dashboard** – Sichtbarkeits-Score (0–100), Erwähnungsrate, Score pro Anbieter,
   Share of Voice gegenüber Konkurrenten, alle Antworten im Detail, CSV/JSON-Export.
5. **Verlauf** – Jede Analyse wird gespeichert; ein Trend-Chart zeigt die Entwicklung über die Zeit.

## Score-Berechnung

Pro Antwort wird ein Gewicht vergeben und über alle Antworten gemittelt (×100):

| Situation | Gewicht |
|---|---|
| Marke im ersten Drittel der Antwort erwähnt | 1.0 |
| Marke im mittleren Drittel | 0.8 |
| Marke im letzten Drittel | 0.6 |
| Domain zusätzlich direkt zitiert | +0.1 Bonus (max. 1.0) |
| Keine Erwähnung | 0 |

## Technik & Datenschutz

- Eine einzige `index.html` ohne Build-Schritt und ohne Backend – läuft lokal per Doppelklick
  oder über GitHub Pages.
- API-Keys und alle Ergebnisse liegen ausschliesslich im `localStorage` des Browsers.
  Die API-Aufrufe gehen direkt vom Browser an OpenAI/Anthropic/Google (kein Zwischenserver).
- Achtung: Jede Analyse verursacht API-Kosten beim jeweiligen Anbieter (mit den voreingestellten
  günstigen Modellen typischerweise wenige Rappen pro Lauf).

## Grenzen des MVP

- Die Browser-Abfragen treffen die reinen Modelle **ohne Websuche** – das Ergebnis zeigt, was die
  Modelle aus ihrem Training über die Marke «wissen». Die Produkt-Oberflächen (ChatGPT mit Suche,
  Gemini mit Google-Anbindung) können abweichen.
- Erwähnungs-Erkennung per Textabgleich (Marke, Aliasse, Domain) – exotische Schreibweisen als
  Alias ergänzen.
- Für automatische, geplante Messungen (z. B. wöchentlich per Cron) wäre ein kleines Backend
  der nächste Ausbauschritt.
