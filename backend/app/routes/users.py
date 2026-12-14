from flask import Blueprint, g, jsonify, request

from ..middleware.auth import roles_required
from ..services.user_service import (
    create_user,
    get_user_by_id,
    get_users,
    reset_user_password,
    set_user_active_status,
    update_user,
)


users_bp = Blueprint(
    "users",
    __name__,
)


MANAGEMENT_ROLES = (
    "CEO",
    "CFO",
    "ADMIN",
)


WRITE_ROLES = (
    "CEO",
    "ADMIN",
)


def _request_context():
    return {
        "ip_address": request.remote_addr,
        "user_agent": request.headers.get(
            "User-Agent"
        ),
    }


@users_bp.get("")
@roles_required(
    *MANAGEMENT_ROLES
)
def list_users():
    users = get_users()

    return (
        jsonify(
            {
                "success": True,
                "data": [
                    user.to_dict()
                    for user in users
                ],
            }
        ),
        200,
    )


@users_bp.get("/<int:user_id>")
@roles_required(
    *MANAGEMENT_ROLES
)
def get_user(user_id):
    user = get_user_by_id(
        user_id
    )

    if not user:
        return (
            jsonify(
                {
                    "success": False,
                    "message": "User not found.",
                }
            ),
            404,
        )

    return (
        jsonify(
            {
                "success": True,
                "data": user.to_dict(),
            }
        ),
        200,
    )


@users_bp.post("")
@roles_required(
    *WRITE_ROLES
)
def create_new_user():
    data = request.get_json(
        silent=True
    ) or {}

    context = _request_context()

    try:
        user = create_user(
            full_name=data.get(
                "full_name",
                "",
            ),
            email=data.get(
                "email",
                "",
            ),
            password=data.get(
                "password",
                "",
            ),
            role=data.get(
                "role",
                "VIEWER",
            ),
            department_id=data.get(
                "department_id"
            ),
            created_by=g.current_user.id,
            **context,
        )

        return (
            jsonify(
                {
                    "success": True,
                    "message": (
                        "User created successfully."
                    ),
                    "data": user.to_dict(),
                }
            ),
            201,
        )

    except ValueError as exc:
        return (
            jsonify(
                {
                    "success": False,
                    "message": str(exc),
                }
            ),
            400,
        )


@users_bp.patch("/<int:user_id>")
@roles_required(
    *WRITE_ROLES
)
def update_existing_user(user_id):
    user = get_user_by_id(
        user_id
    )

    if not user:
        return (
            jsonify(
                {
                    "success": False,
                    "message": "User not found.",
                }
            ),
            404,
        )

    data = request.get_json(
        silent=True
    ) or {}

    if (
        user.id == g.current_user.id
        and data.get("is_active") is False
    ):
        return (
            jsonify(
                {
                    "success": False,
                    "message": (
                        "You cannot deactivate "
                        "your own account."
                    ),
                }
            ),
            400,
        )

    context = _request_context()

    try:
        user = update_user(
            user=user,
            full_name=data.get(
                "full_name"
            ),
            email=data.get(
                "email"
            ),
            role=data.get(
                "role"
            ),
            department_id=data.get(
                "department_id"
            ),
            is_active=data.get(
                "is_active"
            ),
            updated_by=g.current_user.id,
            **context,
        )

        return (
            jsonify(
                {
                    "success": True,
                    "message": (
                        "User updated successfully."
                    ),
                    "data": user.to_dict(),
                }
            ),
            200,
        )

    except ValueError as exc:
        return (
            jsonify(
                {
                    "success": False,
                    "message": str(exc),
                }
            ),
            400,
        )


@users_bp.post(
    "/<int:user_id>/deactivate"
)
@roles_required(
    *WRITE_ROLES
)
def deactivate_user(user_id):
    user = get_user_by_id(
        user_id
    )

    if not user:
        return (
            jsonify(
                {
                    "success": False,
                    "message": "User not found.",
                }
            ),
            404,
        )

    context = _request_context()

    try:
        user = set_user_active_status(
            user=user,
            is_active=False,
            performed_by=g.current_user,
            **context,
        )

        return (
            jsonify(
                {
                    "success": True,
                    "message": (
                        "User deactivated successfully."
                    ),
                    "data": user.to_dict(),
                }
            ),
            200,
        )

    except ValueError as exc:
        return (
            jsonify(
                {
                    "success": False,
                    "message": str(exc),
                }
            ),
            400,
        )


@users_bp.post(
    "/<int:user_id>/activate"
)
@roles_required(
    *WRITE_ROLES
)
def activate_user(user_id):
    user = get_user_by_id(
        user_id
    )

    if not user:
        return (
            jsonify(
                {
                    "success": False,
                    "message": "User not found.",
                }
            ),
            404,
        )

    context = _request_context()

    try:
        user = set_user_active_status(
            user=user,
            is_active=True,
            performed_by=g.current_user,
            **context,
        )

        return (
            jsonify(
                {
                    "success": True,
                    "message": (
                        "User activated successfully."
                    ),
                    "data": user.to_dict(),
                }
            ),
            200,
        )

    except ValueError as exc:
        return (
            jsonify(
                {
                    "success": False,
                    "message": str(exc),
                }
            ),
            400,
        )


@users_bp.post(
    "/<int:user_id>/reset-password"
)
@roles_required(
    *WRITE_ROLES
)
def reset_password(user_id):
    user = get_user_by_id(
        user_id
    )

    if not user:
        return (
            jsonify(
                {
                    "success": False,
                    "message": "User not found.",
                }
            ),
            404,
        )

    data = request.get_json(
        silent=True
    ) or {}

    new_password = data.get(
        "new_password",
        "",
    )

    context = _request_context()

    try:
        user = reset_user_password(
            user=user,
            new_password=new_password,
            performed_by=g.current_user,
            **context,
        )

        return (
            jsonify(
                {
                    "success": True,
                    "message": (
                        "Password reset successfully."
                    ),
                    "data": {
                        "user_id": user.id,
                        "email": user.email,
                    },
                }
            ),
            200,
        )

    except ValueError as exc:
        return (
            jsonify(
                {
                    "success": False,
                    "message": str(exc),
                }
            ),
            400,
        )