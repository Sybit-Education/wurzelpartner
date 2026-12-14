# Design: Wirkung zuerst bei Pflanzungen

## Absicht

Die Startseite und die Pflanzungsübersicht zeigen zuerst den kumulierten Pflanzungsbeitrag und danach die jüngsten Einträge. Besucher sollen die Wirkung schnell erfassen, Menschen hinter den Einträgen entdecken und einen Standort über die Karte öffnen können.

## Ziele

- Echte Summen aus NocoDB statt statischer oder auf die jüngsten Einträge begrenzter Kennzahlen anzeigen.
- Auf der Startseite die Wirkungsübersicht vor der Baumarten-Vorschau platzieren; darunter die neuesten fünf Pflanzungen als chronologischen Feed zeigen.
- Auf der Pflanzungsseite Gesamtwirkung und Suche/Filter über einer chronologischen Liste beibehalten.
- Standorte als Links zur bestehenden Kartenroute `/map` anbieten; keine Koordinaten in den Pflanzungseinträgen ausgeben.
- Öffentliche Namen als „Vorname N.“ anzeigen; bei einteiligen Benutzernamen nur den ersten Buchstaben. Rohwerte dürfen nicht über sichtbaren Text oder `title`-Attribute ausgegeben werden.
- Vorhandene Theme-Tokens und responsive semantische Klassen des Projekts weiterverwenden.

## Nicht-Ziele

- NocoDB-Schema, Registrierung oder bestehendes Verhalten der Kartenansicht ändern.
- Die Karte auf einen einzelnen Standort zentrieren oder eine neue Standortauswahl hinzufügen.
- Beispielnamen oder Beispielkennzahlen in die produktive Oberfläche übernehmen.

## Ansätze

1. **Menschen zuerst:** Personen und jüngste Beiträge führen; aggregierte Wirkung bleibt sekundär. Das stärkt einzelne Geschichten, verzögert aber die Antwort auf „Was haben wir gemeinsam erreicht?“.
2. **Wirkung zuerst (gewählt):** Eine datenbasierte Gesamtaussage führt, gefolgt von chronologischen Beiträgen mit gekürzten Namen und Kartenlinks. Das entspricht der gewählten Richtung und macht die Wirkung ohne Koordinaten sichtbar.
3. **Orte zuerst:** Einträge werden nach Standort gruppiert. Das würde die Karte in den Vordergrund rücken, obwohl die gewünschte Wirkungsaussage und die Menschen wichtiger sind.

## Entscheidungen und Umsetzungsspielraum

- Eine gemeinsame Formatierungsfunktion kürzt alle öffentlichen Benutzernamen konsistent; leere Werte behalten einen neutralen Fallback.
- Die Pflanzen-Gesamtsumme wird über paginierte NocoDB-Datensätze berechnet, nicht aus der begrenzten Liste der neuesten Einträge.
- Einträge zeigen Namen, Datum, Baumanzahl, Baumart/Nachricht soweit vorhanden und den Standort als Link zur Kartenroute.
- Loading-, Fehler- und Leerzustände bleiben erhalten; die bestehende visuelle Sprache bleibt maßgeblich.
- Der Builder kann die Liste innerhalb dieser Hierarchie passend zu den vorhandenen Komponenten responsiv umsetzen.
