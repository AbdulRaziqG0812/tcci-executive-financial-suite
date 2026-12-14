from flask import Blueprint, g, jsonify, request

from ..middleware.auth import roles_required
from ..services.project_service import (
    change_project_status,
    create_project,
    delete_project,
    get_project_by_id,
    get_projects,
    set_project_active_status,
    update_project,
)


projects_bp = Blueprint(
    "projects",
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


@projects_bp.get("")
@roles_required(*MANAGEMENT_ROLES)
def list_projects():
    projects = get_projects()

    return jsonify({
        "success": True,
        "data": [
            project.to_dict()
            for project in projects
        ],
    }), 200


@projects_bp.get("/<int:project_id>")
@roles_required(*MANAGEMENT_ROLES)
def get_project(project_id):
    project = get_project_by_id(
        project_id
    )

    if not project:
        return jsonify({
            "success": False,
            "message": "Project not found.",
        }), 404

    return jsonify({
        "success": True,
        "data": project.to_dict(),
    }), 200


@projects_bp.post("")
@roles_required(*WRITE_ROLES)
def create_new_project():
    data = request.get_json(
        silent=True
    ) or {}

    try:
        project = create_project(
            name=data.get(
                "name",
                "",
            ),
            code=data.get(
                "code",
                "",
            ),
            description=data.get(
                "description"
            ),
            department_id=data.get(
                "department_id"
            ),
            manager=data.get(
                "manager"
            ),
            allocated_budget=data.get(
                "allocated_budget",
                0,
            ),
            actual_spend=data.get(
                "actual_spend",
                0,
            ),
            start_date=data.get(
                "start_date"
            ),
            end_date=data.get(
                "end_date"
            ),
            status=data.get(
                "status",
                "PLANNED",
            ),
            created_by=g.current_user.id,
            **request_context(),
        )

        return jsonify({
            "success": True,
            "message": (
                "Project created successfully."
            ),
            "data": project.to_dict(),
        }), 201

    except ValueError as exc:
        return jsonify({
            "success": False,
            "message": str(exc),
        }), 400


@projects_bp.patch("/<int:project_id>")
@roles_required(*WRITE_ROLES)
def update_existing_project(project_id):
    project = get_project_by_id(
        project_id
    )

    if not project:
        return jsonify({
            "success": False,
            "message": "Project not found.",
        }), 404

    data = request.get_json(
        silent=True
    ) or {}

    try:
        project = update_project(
            project=project,
            name=data.get("name"),
            code=data.get("code"),
            description=data.get(
                "description"
            ),
            department_id=data.get(
                "department_id"
            ),
            manager=data.get(
                "manager"
            ),
            allocated_budget=data.get(
                "allocated_budget"
            ),
            actual_spend=data.get(
                "actual_spend"
            ),
            start_date=data.get(
                "start_date"
            ),
            end_date=data.get(
                "end_date"
            ),
            status=data.get(
                "status"
            ),
            is_active=data.get(
                "is_active"
            ),
            updated_by=g.current_user.id,
            **request_context(),
        )

        return jsonify({
            "success": True,
            "message": (
                "Project updated successfully."
            ),
            "data": project.to_dict(),
        }), 200

    except ValueError as exc:
        return jsonify({
            "success": False,
            "message": str(exc),
        }), 400


@projects_bp.delete("/<int:project_id>")
@roles_required(*WRITE_ROLES)
def delete_existing_project(project_id):
    project = get_project_by_id(
        project_id
    )

    if not project:
        return jsonify({
            "success": False,
            "message": "Project not found.",
        }), 404

    try:
        delete_project(
            project=project,
            deleted_by=g.current_user,
            **request_context(),
        )

        return jsonify({
            "success": True,
            "message": (
                "Project deleted successfully."
            ),
        }), 200

    except Exception:
        from ..extensions import db

        db.session.rollback()

        return jsonify({
            "success": False,
            "message": (
                "Unable to delete project. "
                "It may be referenced by existing records."
            ),
        }), 409


@projects_bp.post(
    "/<int:project_id>/activate"
)
@roles_required(*WRITE_ROLES)
def activate_project(project_id):
    project = get_project_by_id(
        project_id
    )

    if not project:
        return jsonify({
            "success": False,
            "message": "Project not found.",
        }), 404

    project = set_project_active_status(
        project=project,
        is_active=True,
        performed_by=g.current_user,
        **request_context(),
    )

    return jsonify({
        "success": True,
        "message": (
            "Project activated successfully."
        ),
        "data": project.to_dict(),
    }), 200


@projects_bp.post(
    "/<int:project_id>/deactivate"
)
@roles_required(*WRITE_ROLES)
def deactivate_project(project_id):
    project = get_project_by_id(
        project_id
    )

    if not project:
        return jsonify({
            "success": False,
            "message": "Project not found.",
        }), 404

    project = set_project_active_status(
        project=project,
        is_active=False,
        performed_by=g.current_user,
        **request_context(),
    )

    return jsonify({
        "success": True,
        "message": (
            "Project deactivated successfully."
        ),
        "data": project.to_dict(),
    }), 200


@projects_bp.post(
    "/<int:project_id>/status"
)
@roles_required(*WRITE_ROLES)
def update_project_status(project_id):
    project = get_project_by_id(
        project_id
    )

    if not project:
        return jsonify({
            "success": False,
            "message": "Project not found.",
        }), 404

    data = request.get_json(
        silent=True
    ) or {}

    try:
        project = change_project_status(
            project=project,
            status=data.get(
                "status",
                "",
            ),
            performed_by=g.current_user,
            **request_context(),
        )

        return jsonify({
            "success": True,
            "message": (
                "Project status updated successfully."
            ),
            "data": project.to_dict(),
        }), 200

    except ValueError as exc:
        return jsonify({
            "success": False,
            "message": str(exc),
        }), 400