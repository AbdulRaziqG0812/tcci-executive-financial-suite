from flask import Blueprint, jsonify, request

from ..middleware.auth import roles_required
from ..services.audit_service import (
    get_audit_log_by_id,
    get_audit_log_statistics,
    get_audit_logs,
    serialize_audit_log,
)


audit_logs_bp = Blueprint(
    "audit_logs",
    __name__,
)


@audit_logs_bp.get("")
@roles_required(
    "CEO",
    "CFO",
    "ADMIN",
)
def list_audit_logs():
    try:
        result = get_audit_logs(
            action=request.args.get(
                "action"
            ),
            resource_type=request.args.get(
                "resource_type"
            ),
            resource_id=request.args.get(
                "resource_id"
            ),
            user_id=request.args.get(
                "user_id"
            ),
            start_date=request.args.get(
                "start_date"
            ),
            end_date=request.args.get(
                "end_date"
            ),
            page=request.args.get(
                "page",
                1,
            ),
            per_page=request.args.get(
                "per_page",
                50,
            ),
        )

        return (
            jsonify(
                {
                    "success": True,
                    "data": result["items"],
                    "pagination": result[
                        "pagination"
                    ],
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


@audit_logs_bp.get("/statistics")
@roles_required(
    "CEO",
    "CFO",
    "ADMIN",
)
def audit_log_statistics():
    try:
        statistics = (
            get_audit_log_statistics()
        )

        return (
            jsonify(
                {
                    "success": True,
                    "data": statistics,
                }
            ),
            200,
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


@audit_logs_bp.get("/<int:audit_log_id>")
@roles_required(
    "CEO",
    "CFO",
    "ADMIN",
)
def get_audit_log(audit_log_id):
    try:
        audit_log = (
            get_audit_log_by_id(
                audit_log_id
            )
        )

        if not audit_log:
            return (
                jsonify(
                    {
                        "success": False,
                        "message": (
                            "Audit log not found."
                        ),
                    }
                ),
                404,
            )

        return (
            jsonify(
                {
                    "success": True,
                    "data": serialize_audit_log(
                        audit_log
                    ),
                }
            ),
            200,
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