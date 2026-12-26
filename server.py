import http.server

PORT = 8080


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()


class ReusableThreadingServer(http.server.ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True


if __name__ == "__main__":
    with ReusableThreadingServer(("", PORT), NoCacheHandler) as httpd:
        print(f"F1 FAMILY 2027 running at http://localhost:{PORT}/ (Threaded No-Cache mode)")
        httpd.serve_forever()
