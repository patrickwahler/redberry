# Mitwirken an RedBerry

Vielen Dank für dein Interesse an RedBerry! Beiträge in Form von Bug-Reports, Feature-Vorschlägen, Übersetzungen, Dokumentation und Pull Requests sind herzlich willkommen.

## Entwicklungsrichtlinien

1. **Barrierefreiheit (WCAG 2.2 AA & W3C):**
   - Keine Inline-CSS-Styles (`style="..."`) und kein Inline-JavaScript (`onclick="..."`).
   - Semantisches HTML, Tastaturbedienbarkeit und geprüfte Kontraste im Light- und Dark-Mode sind Pflicht.
2. **Ressourcenschonend für Raspberry Pi:**
   - Der Backend-Daemon muss ohne CGO für `linux/arm64` kompilierbar bleiben (`CGO_ENABLED=0`).
3. **Tests & Builds vor PR:**
   - Backend: `cd backend && go test ./...`
   - Frontend: `cd frontend && npm run build`
   - Webseite: `cd website && npm run build`
