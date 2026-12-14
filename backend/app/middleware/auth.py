from functools import wraps

import jwt
from flask import g, jsonify, request

from ..extensions import db
from ..models import User
from ..utils.security import decode_access_token


def get_bearer_token():
    authorization = request.headers.get(
        "Authorization",
        "",
    )

    if not authorization.startswith("Bearer "):
        return None

    return authorization.split(
        " ",
        1,
    )[1].strip()


def token_required(view_function):
    @wraps(view_function)
    def decorated(*args, **kwargs):
        token = get_bearer_token()

        if not token:
            return (
                jsonify(
                    {
                        "success": False,
                        "message": (
                            "Authentication token is required."
                        ),
                    }
                ),
                401,
            )

        try:
            payload = decode_access_token(token)

        except jwt.ExpiredSignatureError:
            return (
                jsonify(
                    {
                        "success": False,
                        "message": "Authentication token has expired.",
                    }
                ),
                401,
            )

        except jwt.InvalidTokenError:
            return (
                jsonify(
                    {
                        "success": False,
                        "message": "Invalid authentication token.",
                    }
                ),
                401,
            )

        user_id = payload.get("sub")

        if not user_id:
            return (
                jsonify(
                    {
                        "success": False,
                        "message": "Invalid token payload.",
                    }
                ),
                401,
            )

        user = db.session.get(
            User,
            int(user_id),
        )

        if not user:
            return (
                jsonify(
                    {
                        "success": False,
                        "message": "User account not found.",
                    }
                ),
                401,
            )

        if not user.is_active:
            return (
                jsonify(
                    {
                        "success": False,
                        "message": "User account is inactive.",
                    }
                ),
                403,
            )

        g.current_user = user
        g.jwt_payload = payload

        return view_function(*args, **kwargs)

    return decorated


def roles_required(*allowed_roles):
    def decorator(view_function):
        @wraps(view_function)
        @token_required
        def decorated(*args, **kwargs):
            user = g.current_user

            if user.role not in allowed_roles:
                return (
                    jsonify(
                        {
                            "success": False,
                            "message": (
                                "You do not have permission "
                                "to perform this action."
                            ),
                        }
                    ),
                    403,
                )

            return view_function(*args, **kwargs)

        return decorated

    return decorator