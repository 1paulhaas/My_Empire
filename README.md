# MY EMPIRE PWA – erster Prototyp

## Enthalten
- Mobile-first Web-App mit dunklem Tycoon-Finanzdesign
- Deutschlandkarte auf Basis von Leaflet und CARTO Dark Tiles
- Assets manuell erfassen, nach Kategorien markieren und löschen
- Garagen, Immobilien, Aktien/ETFs, Bankkonten, Krypto, Bargeld und Verbindlichkeiten
- Ausklappbares Dashboard mit Nettovermögen, Vermögen, Schulden und Monats-Cashflow
- Einnahmen und Ausgaben erfassen
- Lokale Speicherung im Browser (`localStorage`)
- JSON-Export und -Import
- PWA-Manifest und Service Worker

## Lokal testen
`index.html` in einem Browser öffnen. Für Service Worker/PWA-Installation ist HTTPS oder localhost erforderlich.

## Auf dem iPhone installieren
1. Dateien auf einen statischen HTTPS-Host laden, z. B. GitHub Pages.
2. Die veröffentlichte URL in Safari öffnen.
3. Teilen → „Zum Home-Bildschirm“ → „Hinzufügen“.
4. App über das MY-EMPIRE-Symbol öffnen.

## Wichtige Grenzen dieses Prototyps
- Die Karte und Kartendaten benötigen Internet; der Kartenstil stammt von CARTO und Kartendaten von OpenStreetMap.
- Die Oberfläche ist eine 2D-Karte mit spielerisch gestalteten Markern, noch keine echte 3D-Spielwelt.
- Aktien- und Kryptokurse sind noch nicht angebunden; Werte werden manuell gepflegt.
- Daten bleiben in diesem Browser auf diesem Gerät. Browserdaten löschen kann sie entfernen. Regelmäßig JSON-Backups exportieren.
- Keine Bankanbindung, keine Cloud-Synchronisierung und keine steuerliche/buchhalterische Prüfung.
- Vor echter Nutzung mit sensiblen Finanzdaten sollten Datenschutz, Backup, Zugriffsschutz und Sicherheitskonzept weiter ausgebaut werden.
