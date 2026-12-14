from flask import Blueprint, jsonify, request

from ..middleware.auth import roles_required
from ..services.dashboard_service import (
    get_dashboard_overview,
)


dashboard_bp = Blueprint(
    "dashboard",
    __name__,
)


@dashboard_bp.get("/overview")
@roles_required(
    "CEO",
    "CFO",
    "ADMIN",
    "VIEWER",
)
def dashboard_overview():
    try:
        data = get_dashboard_overview(
            start_date=request.args.get(
                "start_date"
            ),
            end_date=request.args.get(
                "end_date"
            ),
            department_id=request.args.get(
                "department_id"
            ),
            project_id=request.args.get(
                "project_id"
            ),
        )

        return (
            jsonify(
                {
                    "success": True,
                    "data": data,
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

    except Exception as exc:
        return (
            jsonify(
                {
                    "success": False,
                    "message": str(exc),
                }
            ),
            500,
        )