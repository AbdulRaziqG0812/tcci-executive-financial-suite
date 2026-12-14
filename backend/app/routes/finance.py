from datetime import date

from flask import Blueprint, jsonify, request

from ..middleware.auth import roles_required
from ..services.financial_service import (
    calculate_financial_summary,
    calculate_project_financials,
    get_all_project_financials,
)
from ..services.project_service import get_project_by_id


finance_bp = Blueprint(
    "finance",
    __name__,
)


READ_ROLES = (
    "CEO",
    "CFO",
    "ADMIN",
)


def parse_date_parameter(
    value,
    field_name,
):
    if not value:
        return None

    try:
        return date.fromisoformat(
            value
        )
    except ValueError:
        raise ValueError(
            f"{field_name} must use YYYY-MM-DD format."
        )


@finance_bp.get("/summary")
@roles_required(*READ_ROLES)
def financial_summary():
    try:
        start_date = parse_date_parameter(
            request.args.get(
                "start_date"
            ),
            "Start date",
        )

        end_date = parse_date_parameter(
            request.args.get(
                "end_date"
            ),
            "End date",
        )

        department_id = request.args.get(
            "department_id",
            type=int,
        )

        project_id = request.args.get(
            "project_id",
            type=int,
        )

        if (
            start_date
            and end_date
            and start_date > end_date
        ):
            return jsonify({
                "success": False,
                "message": (
                    "Start date cannot be after end date."
                ),
            }), 400

        summary = calculate_financial_summary(
            start_date=start_date,
            end_date=end_date,
            department_id=department_id,
            project_id=project_id,
        )

        return jsonify({
            "success": True,
            "data": summary,
        }), 200

    except ValueError as exc:
        return jsonify({
            "success": False,
            "message": str(exc),
        }), 400


@finance_bp.get(
    "/projects/<int:project_id>"
)
@roles_required(*READ_ROLES)
def project_financial_summary(
    project_id,
):
    project = get_project_by_id(
        project_id
    )

    if not project:
        return jsonify({
            "success": False,
            "message": "Project not found.",
        }), 404

    try:
        start_date = parse_date_parameter(
            request.args.get(
                "start_date"
            ),
            "Start date",
        )

        end_date = parse_date_parameter(
            request.args.get(
                "end_date"
            ),
            "End date",
        )

        if (
            start_date
            and end_date
            and start_date > end_date
        ):
            return jsonify({
                "success": False,
                "message": (
                    "Start date cannot be after end date."
                ),
            }), 400

        summary = calculate_project_financials(
            project,
            start_date,
            end_date,
        )

        return jsonify({
            "success": True,
            "data": summary,
        }), 200

    except ValueError as exc:
        return jsonify({
            "success": False,
            "message": str(exc),
        }), 400


@finance_bp.get(
    "/projects"
)
@roles_required(*READ_ROLES)
def all_project_financials():
    try:
        start_date = parse_date_parameter(
            request.args.get(
                "start_date"
            ),
            "Start date",
        )

        end_date = parse_date_parameter(
            request.args.get(
                "end_date"
            ),
            "End date",
        )

        if (
            start_date
            and end_date
            and start_date > end_date
        ):
            return jsonify({
                "success": False,
                "message": (
                    "Start date cannot be after end date."
                ),
            }), 400

        data = get_all_project_financials(
            start_date,
            end_date,
        )

        return jsonify({
            "success": True,
            "data": data,
        }), 200

    except ValueError as exc:
        return jsonify({
            "success": False,
            "message": str(exc),
        }), 400