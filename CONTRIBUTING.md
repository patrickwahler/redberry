# Contributing to RedBerry

Thank you for your interest in contributing to RedBerry! Bug reports, feature ideas, translations, documentation improvements, and pull requests are all welcome.

## Development Guidelines

1. **Accessibility (WCAG 2.2 AA & W3C):**
   - No inline CSS styles (`style="..."`) and no inline JavaScript (`onclick="..."` / inline `<script>`).
   - Semantic HTML, full keyboard navigation, and verified color contrast in both Light and Dark mode are required.
2. **Internationalization (Admin UI):**
   - Keep both English (`en`) and German (`de`) translation keys in sync for all UI strings and Minecraft property descriptions.
3. **Raspberry Pi Resource Efficiency:**
   - The backend daemon must remain pure Go and cross-compile for `linux/arm64` with `CGO_ENABLED=0`.
4. **Tests & Builds Before Opening a PR:**
   - Backend: `cd backend && go vet ./... && go test ./...`
   - Frontend: `cd frontend && npx tsc --noEmit && npm run build`
   - Website: `cd website && npm run build`
