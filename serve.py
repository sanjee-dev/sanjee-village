"""Local dev server for the frontend: like `python -m http.server`, but tells
the browser never to reuse stale copies, so every edit shows on a normal refresh.

Usage (from D:\\Village):  python serve.py          -> http://127.0.0.1:5173/
"""
import http.server
import socketserver
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 5173


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        # Opening the page also wipes any copies Chrome stored earlier (from a
        # plain http.server), so an old footer/scene can never come back.
        path = self.path.split("?", 1)[0]
        if path == "/" or path.endswith(".html"):
            self.send_header("Clear-Site-Data", '"cache"')
        super().end_headers()


class Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


if __name__ == "__main__":
    with Server(("127.0.0.1", PORT), NoCacheHandler) as httpd:
        print(f"Serving D:\\Village at http://127.0.0.1:{PORT}/ (no cache)")
        httpd.serve_forever()
