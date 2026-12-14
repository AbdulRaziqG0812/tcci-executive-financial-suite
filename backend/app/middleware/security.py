from flask import request


def register_security(app):
    @app.after_request
    def apply_security_headers(response):
        response.headers[
            "X-Content-Type-Options"
        ] = "nosniff"

        response.headers[
            "X-Frame-Options"
        ] = "DENY"

        response.headers[
            "Referrer-Policy"
        ] = "strict-origin-when-cross-origin"

        response.headers[
            "Permissions-Policy"
        ] = (
            "camera=(), "
            "microphone=(), "
            "geolocation=()"
        )

        response.headers[
            "Cache-Control"
        ] = (
            "no-store"
            if request.path.startswith("/api/")
            else response.headers.get(
                "Cache-Control",
                "no-cache",
            )
        )

        return response