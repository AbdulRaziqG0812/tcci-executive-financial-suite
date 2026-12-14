from flask import jsonify


def register_error_handlers(app):

    @app.errorhandler(400)
    def handle_bad_request(error):
        return (
            jsonify(
                {
                    "success": False,
                    "message": (
                        "The request could not be processed."
                    ),
                    "error_code": "BAD_REQUEST",
                }
            ),
            400,
        )

    @app.errorhandler(401)
    def handle_unauthorized(error):
        return (
            jsonify(
                {
                    "success": False,
                    "message": (
                        "Authentication is required."
                    ),
                    "error_code": "UNAUTHORIZED",
                }
            ),
            401,
        )

    @app.errorhandler(403)
    def handle_forbidden(error):
        return (
            jsonify(
                {
                    "success": False,
                    "message": (
                        "You do not have permission "
                        "to perform this action."
                    ),
                    "error_code": "FORBIDDEN",
                }
            ),
            403,
        )

    @app.errorhandler(404)
    def handle_not_found(error):
        return (
            jsonify(
                {
                    "success": False,
                    "message": (
                        "The requested resource "
                        "was not found."
                    ),
                    "error_code": "NOT_FOUND",
                }
            ),
            404,
        )

    @app.errorhandler(405)
    def handle_method_not_allowed(error):
        return (
            jsonify(
                {
                    "success": False,
                    "message": (
                        "HTTP method is not allowed "
                        "for this endpoint."
                    ),
                    "error_code": "METHOD_NOT_ALLOWED",
                }
            ),
            405,
        )

    @app.errorhandler(413)
    def handle_request_too_large(error):
        return (
            jsonify(
                {
                    "success": False,
                    "message": (
                        "Request payload is too large."
                    ),
                    "error_code": "REQUEST_TOO_LARGE",
                }
            ),
            413,
        )

    @app.errorhandler(429)
    def handle_rate_limit(error):
        return (
            jsonify(
                {
                    "success": False,
                    "message": (
                        "Too many requests. "
                        "Please try again later."
                    ),
                    "error_code": "RATE_LIMIT_EXCEEDED",
                }
            ),
            429,
        )

    @app.errorhandler(500)
    def handle_internal_error(error):
        return (
            jsonify(
                {
                    "success": False,
                    "message": (
                        "An internal server error occurred."
                    ),
                    "error_code": "INTERNAL_SERVER_ERROR",
                }
            ),
            500,
        )