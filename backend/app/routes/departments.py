from flask import Blueprint, g, jsonify, request

from ..middleware.auth import roles_required
from ..services.department_service import (
    create_department,
    get_department_by_id,
    get_departments,
    set_department_active_status,
    update_department,
)


departments_bp = Blueprint(
    "departments",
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


@departments_bp.get("")
@roles_required(*MANAGEMENT_ROLES)
def list_departments():
    departments = get_departments()

    return jsonify({
        "success": True,
        "data": [
            department.to_dict()
            for department in departments
        ],
    }), 200


@departments_bp.get("/<int:department_id>")
@roles_required(*MANAGEMENT_ROLES)
def get_department(department_id):
    department = get_department_by_id(
        department_id
    )

    if not department:
        return jsonify({
            "success": False,
            "message": "Department not found.",
        }), 404

    return jsonify({
        "success": True,
        "data": department.to_dict(),
    }), 200


@departments_bp.post("")
@roles_required(*WRITE_ROLES)
def create_new_department():
    data = request.get_json(
        silent=True
    ) or {}

    try:
        department = create_department(
            name=data.get("name", ""),
            code=data.get("code", ""),
            description=data.get("description"),
            created_by=g.current_user.id,
            **request_context(),
        )

        return jsonify({
            "success": True,
            "message": "Department created successfully.",
            "data": department.to_dict(),
        }), 201

    except ValueError as exc:
        return jsonify({
            "success": False,
            "message": str(exc),
        }), 400


@departments_bp.patch("/<int:department_id>")
@roles_required(*WRITE_ROLES)
def update_existing_department(department_id):
    department = get_department_by_id(
        department_id
    )

    if not department:
        return jsonify({
            "success": False,
            "message": "Department not found.",
        }), 404

    data = request.get_json(
        silent=True
    ) or {}

    try:
        department = update_department(
            department=department,
            name=data.get("name"),
            code=data.get("code"),
            description=data.get("description"),
            is_active=data.get("is_active"),
            updated_by=g.current_user.id,
            **request_context(),
        )

        return jsonify({
            "success": True,
            "message": "Department updated successfully.",
            "data": department.to_dict(),
        }), 200

    except ValueError as exc:
        return jsonify({
            "success": False,
            "message": str(exc),
        }), 400


@departments_bp.post(
    "/<int:department_id>/deactivate"
)
@roles_required(*WRITE_ROLES)
def deactivate_department(department_id):
    department = get_department_by_id(
        department_id
    )

    if not department:
        return jsonify({
            "success": False,
            "message": "Department not found.",
        }), 404

    department = set_department_active_status(
        department=department,
        is_active=False,
        performed_by=g.current_user,
        **request_context(),
    )

    return jsonify({
        "success": True,
        "message": "Department deactivated successfully.",
        "data": department.to_dict(),
    }), 200


@departments_bp.post(
    "/<int:department_id>/activate"
)
@roles_required(*WRITE_ROLES)
def activate_department(department_id):
    department = get_department_by_id(
        department_id
    )

    if not department:
        return jsonify({
            "success": False,
            "message": "Department not found.",
        }), 404

    department = set_department_active_status(
        department=department,
        is_active=True,
        performed_by=g.current_user,
        **request_context(),
    )

    return jsonify({
        "success": True,
        "message": "Department activated successfully.",
        "data": department.to_dict(),
    }), 200