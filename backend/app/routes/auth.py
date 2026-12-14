from flask import Blueprint, g, jsonify, request

from ..middleware.auth import token_required
from ..services.auth_service import authenticate_user
from ..utils.validators import validate_email


auth_bp = Blueprint(
    "auth",
    __name__,
)


@auth_bp.post("/login")
def login():
    data = request.get_json(
        silent=True
    ) or {}

    email = data.get(
        "email",
        "",
    )

    password = data.get(
        "password",
        "",
    )

    if not isinstance(email, str):
        email = ""

    if not isinstance(password, str):
        password = ""

    email = email.strip()

    if not email or not password:
        return (
            jsonify(
                {
                    "success": False,
                    "message": (
                        "Email and password are required."
                    ),
                }
            ),
            400,
        )

    if not validate_email(email):
        return (
            jsonify(
                {
                    "success": False,
                    "message": (
                        "Please provide a valid email address."
                    ),
                }
            ),
            400,
        )

    if len(password) > 128:
        return (
            jsonify(
                {
                    "success": False,
                    "message": (
                        "Invalid email or password."
                    ),
                }
            ),
            401,
        )

    result, error = authenticate_user(
        email,
        password,
    )

    if error:
        return (
            jsonify(
                {
                    "success": False,
                    "message": error,
                }
            ),
            401,
        )

    return (
        jsonify(
            {
                "success": True,
                "message": "Login successful.",
                "data": result,
            }
        ),
        200,
    )


@auth_bp.get("/me")
@token_required
def current_user():
    return (
        jsonify(
            {
                "success": True,
                "data": g.current_user.to_dict(),
            }
        ),
        200,
    )