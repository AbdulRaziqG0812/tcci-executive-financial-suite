from flask import Blueprint, g, jsonify, request

from ..middleware.auth import roles_required
from ..services.tax_service import (
    create_tax_setting,
    get_tax_setting_by_id,
    get_tax_settings,
    set_tax_setting_active_status,
    update_tax_setting,
)


READ_ROLES = (
    "CEO",
    "CFO",
    "ADMIN",
)

WRITE_ROLES = (
    "CEO",
    "ADMIN",
)


tax_settings_bp = Blueprint(
    "tax_settings",
    __name__,
)


def request_context():
    return {
        "ip_address": request.remote_addr,
        "user_agent": request.headers.get(
            "User-Agent"
        ),
    }


@tax_settings_bp.get("")
@roles_required(*READ_ROLES)
def list_tax_settings():
    settings = get_tax_settings()

    return jsonify({
        "success": True,
        "data": [
            setting.to_dict()
            for setting in settings
        ],
    }), 200


@tax_settings_bp.get("/<int:tax_setting_id>")
@roles_required(*READ_ROLES)
def get_tax_setting(tax_setting_id):
    setting = get_tax_setting_by_id(
        tax_setting_id
    )

    if not setting:
        return jsonify({
            "success": False,
            "message": "Tax setting not found.",
        }), 404

    return jsonify({
        "success": True,
        "data": setting.to_dict(),
    }), 200


@tax_settings_bp.post("")
@roles_required(*WRITE_ROLES)
def create_new_tax_setting():
    data = request.get_json(
        silent=True
    ) or {}

    try:
        setting = create_tax_setting(
            name=data.get(
                "name",
                "",
            ),
            tax_type=data.get(
                "tax_type",
                "OTHER",
            ),
            rate=data.get(
                "rate",
                0,
            ),
            jurisdiction=data.get(
                "jurisdiction"
            ),
            effective_from=data.get(
                "effective_from"
            ),
            effective_to=data.get(
                "effective_to"
            ),
            is_active=data.get(
                "is_active",
                True,
            ),
            description=data.get(
                "description"
            ),
            created_by=g.current_user.id,
            **request_context(),
        )

        return jsonify({
            "success": True,
            "message": (
                "Tax setting created successfully."
            ),
            "data": setting.to_dict(),
        }), 201

    except ValueError as exc:
        return jsonify({
            "success": False,
            "message": str(exc),
        }), 400


@tax_settings_bp.patch(
    "/<int:tax_setting_id>"
)
@roles_required(*WRITE_ROLES)
def update_existing_tax_setting(
    tax_setting_id,
):
    setting = get_tax_setting_by_id(
        tax_setting_id
    )

    if not setting:
        return jsonify({
            "success": False,
            "message": "Tax setting not found.",
        }), 404

    data = request.get_json(
        silent=True
    ) or {}

    try:
        setting = update_tax_setting(
            setting=setting,
            name=data.get("name"),
            tax_type=data.get(
                "tax_type"
            ),
            rate=data.get("rate"),
            jurisdiction=data.get(
                "jurisdiction"
            ),
            effective_from=data.get(
                "effective_from"
            ),
            effective_to=data.get(
                "effective_to"
            ),
            is_active=data.get(
                "is_active"
            ),
            description=data.get(
                "description"
            ),
            updated_by=g.current_user.id,
            **request_context(),
        )

        return jsonify({
            "success": True,
            "message": (
                "Tax setting updated successfully."
            ),
            "data": setting.to_dict(),
        }), 200

    except ValueError as exc:
        return jsonify({
            "success": False,
            "message": str(exc),
        }), 400


@tax_settings_bp.post(
    "/<int:tax_setting_id>/activate"
)
@roles_required(*WRITE_ROLES)
def activate_tax_setting(
    tax_setting_id,
):
    setting = get_tax_setting_by_id(
        tax_setting_id
    )

    if not setting:
        return jsonify({
            "success": False,
            "message": "Tax setting not found.",
        }), 404

    setting = set_tax_setting_active_status(
        setting=setting,
        is_active=True,
        performed_by=g.current_user,
        **request_context(),
    )

    return jsonify({
        "success": True,
        "message": (
            "Tax setting activated successfully."
        ),
        "data": setting.to_dict(),
    }), 200


@tax_settings_bp.post(
    "/<int:tax_setting_id>/deactivate"
)
@roles_required(*WRITE_ROLES)
def deactivate_tax_setting(
    tax_setting_id,
):
    setting = get_tax_setting_by_id(
        tax_setting_id
    )

    if not setting:
        return jsonify({
            "success": False,
            "message": "Tax setting not found.",
        }), 404

    setting = set_tax_setting_active_status(
        setting=setting,
        is_active=False,
        performed_by=g.current_user,
        **request_context(),
    )

    return jsonify({
        "success": True,
        "message": (
            "Tax setting deactivated successfully."
        ),
        "data": setting.to_dict(),
    }), 200