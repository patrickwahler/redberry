package webui

import (
	"embed"
	"io/fs"
	"net/http"
	"path"
	"strings"
)

//go:embed all:dist
var distFS embed.FS

const fallbackHTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>RedBerry — Minecraft Server Manager</title>
</head>
<body>
  <main id="main-content">
    <h1>RedBerry Daemon</h1>
    <p>The RedBerry backend API is running, but the Web UI bundle has not been built into <code>internal/webui/dist</code> yet.</p>
    <nav aria-label="API endpoints">
      <ul>
        <li><a href="/api/health">API Health Check</a></li>
        <li><a href="/api/system/metrics">System Metrics</a></li>
        <li><a href="/api/versions?engine=paper">Available PaperMC Versions</a></li>
      </ul>
    </nav>
  </main>
</body>
</html>
`

// Handler serves the embedded Single Page Application from dist/.
// If dist/index.html is not present (e.g., during backend-only development),
// it serves a minimal accessible HTML status page.
func Handler() http.Handler {
	sub, err := fs.Sub(distFS, "dist")
	if err != nil {
		return fallbackHandler()
	}

	if _, err := fs.Stat(sub, "index.html"); err != nil {
		return fallbackHandler()
	}

	fileServer := http.FileServer(http.FS(sub))

	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if strings.HasPrefix(r.URL.Path, "/api/") {
			http.NotFound(w, r)
			return
		}

		cleanPath := strings.TrimPrefix(path.Clean("/"+r.URL.Path), "/")
		if cleanPath == "" {
			cleanPath = "index.html"
		}

		if _, err := fs.Stat(sub, cleanPath); err == nil {
			fileServer.ServeHTTP(w, r)
			return
		}

		// SPA fallback: serve index.html for client-side routes.
		indexBytes, err := fs.ReadFile(sub, "index.html")
		if err != nil {
			http.Error(w, "UI unavailable", http.StatusInternalServerError)
			return
		}
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write(indexBytes)
	})
}

func fallbackHandler() http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if strings.HasPrefix(r.URL.Path, "/api/") {
			http.NotFound(w, r)
			return
		}
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte(fallbackHTML))
	})
}
