"""Serve the launcher on http://localhost:5174 without browser caching,
so edits to config.js, app.js or styles.css show up on a normal refresh."""
import functools, http.server, os, sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 5174
ROOT = os.path.dirname(os.path.abspath(__file__))

class NoCache(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      ".webmanifest": "application/manifest+json"}

    def translate_path(self, path):
        # The published copy lives under /second-brain/ (GitHub Pages); some demo builds
        # (Atlas) link to that prefix, so serve it from this folder too.
        if path.startswith("/second-brain/"):
            path = path[len("/second-brain"):]
        return super().translate_path(path)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

http.server.ThreadingHTTPServer(
    ("127.0.0.1", PORT), functools.partial(NoCache, directory=ROOT)
).serve_forever()
