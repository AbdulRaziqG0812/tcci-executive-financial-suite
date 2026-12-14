from flask import Blueprint, g, jsonify, request

from ..middleware.auth import roles_required
from ..services.category_service import (
    create_category,
    get_categories,
    get_category_by_id,
    set_category_active_status,
    update_category,
)


categories_bp = Blueprint(
    "categories",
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


def request_context():
    return {
        "ip_address": request.remote_addr,
        "user_agent": request.headers.get(
            "User-Agent"
        ),
    }


@categories_bp.get("")
@roles_required(*MANAGEMENT_ROLES)
def list_categories():
    categories = get_categories()

    return jsonify({
        "success": True,
        "data": [
            category.to_dict()
            for category in categories
        ],
    }), 200


@categories_bp.get("/<int:category_id>")
@roles_required(*MANAGEMENT_ROLES)
def get_category(category_id):
    category = get_category_by_id(
        category_id
    )

    if not category:
        return jsonify({
            "success": False,
            "message": "Category not found.",
        }), 404

    return jsonify({
        "success": True,
        "data": category.to_dict(),
    }), 200


@categories_bp.post("")
@roles_required(*WRITE_ROLES)
def create_new_category():
    data = request.get_json(
        silent=True
    ) or {}

    try:
        category = create_category(
            name=data.get("name", ""),
            code=data.get("code", ""),
            category_type=data.get(
                "category_type",
                "",
            ),
            description=data.get("description"),
            created_by=g.current_user.id,
            **request_context(),
        )

        return jsonify({
            "success": True,
            "message": "Category created successfully.",
            "data": category.to_dict(),
        }), 201

    except ValueError as exc:
        return jsonify({
            "success": False,
            "message": str(exc),
        }), 400


@categories_bp.patch("/<int:category_id>")
@roles_required(*WRITE_ROLES)
def update_existing_category(category_id):
    category = get_category_by_id(
        category_id
    )

    if not category:
        return jsonify({
            "success": False,
            "message": "Category not found.",
        }), 404

    data = request.get_json(
        silent=True
    ) or {}

    try:
        category = update_category(
            category=category,
            name=data.get("name"),
            code=data.get("code"),
            category_type=data.get(
                "category_type"
            ),
            description=data.get("description"),
            is_active=data.get("is_active"),
            updated_by=g.current_user.id,
            **request_context(),
        )

        return jsonify({
            "success": True,
            "message": "Category updated successfully.",
            "data": category.to_dict(),
        }), 200

    except ValueError as exc:
        return jsonify({
            "success": False,
            "message": str(exc),
        }), 400


@categories_bp.post(
    "/<int:category_id>/deactivate"
)
@roles_required(*WRITE_ROLES)
def deactivate_category(category_id):
    category = get_category_by_id(
        category_id
    )

    if not category:
        return jsonify({
            "success": False,
            "message": "Category not found.",
        }), 404

    category = set_category_active_status(
        category=category,
        is_active=False,
        performed_by=g.current_user,
        **request_context(),
    )

    return jsonify({
        "success": True,
        "message": "Category deactivated successfully.",
        "data": category.to_dict(),
    }), 200


@categories_bp.post(
    "/<int:category_id>/activate"
)
@roles_required(*WRITE_ROLES)
def activate_category(category_id):
    category = get_category_by_id(
        category_id
    )

    if not category:
        return jsonify({
            "success": False,
            "message": "Category not found.",
        }), 404

    category = set_category_active_status(
        category=category,
        is_active=True,
        performed_by=g.current_user,
        **request_context(),
    )

    return jsonify({
        "success": True,
        "message": "Category activated successfully.",
        "data": category.to_dict(),
    }), 200