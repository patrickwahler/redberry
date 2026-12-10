# Contributing

PRs, bug reports, translations and ideas are always welcome.

## A few ground rules

- Keep the admin UI and website accessible (semantic HTML, keyboard nav, proper contrast in light and dark mode, no inline CSS or inline JS).
- If you add UI strings, add them to both `frontend/src/i18n/en.ts` and `frontend/src/i18n/de.ts`.
- Keep the Go backend pure Go (`CGO_ENABLED=0`) so cross-compiling for `linux/arm64` stays painless.

## Before opening a PR

```bash
cd backend && go vet ./... && go test ./...
cd ../frontend && npx tsc --noEmit && npm run build
cd ../website && npm run build
```
