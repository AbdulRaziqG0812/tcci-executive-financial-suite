from flask import Blueprint, jsonify, request

from ..middleware.auth import roles_required
from ..services.report_service import (
    get_department_report,
    get_financial_report,
    get_project_report,
    get_transaction_report,
)


reports_bp = Blueprint(
    "reports",
    __name__,
)


def _report_filters():
    return {
        "start_date": request.args.get(
            "start_date"
        ),
        "end_date": request.args.get(
            "end_date"
        ),
        "department_id": request.args.get(
            "department_id"
        ),
        "project_id": request.args.get(
            "project_id"
        ),
    }


@reports_bp.get("/financial")
@roles_required(
    "CEO",
    "CFO",
    "ADMIN",
    "VIEWER",
)
def financial_report():
    try:
        data = get_financial_report(
            **_report_filters()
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


@reports_bp.get("/transactions")
@roles_required(
    "CEO",
    "CFO",
    "ADMIN",
    "VIEWER",
)
def transaction_report():
    try:
        data = get_transaction_report(
            **_report_filters()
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


@reports_bp.get("/projects")
@roles_required(
    "CEO",
    "CFO",
    "ADMIN",
    "VIEWER",
)
def project_report():
    try:
        data = get_project_report(
            **_report_filters()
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


@reports_bp.get("/departments")
@roles_required(
    "CEO",
    "CFO",
    "ADMIN",
    "VIEWER",
)
def department_report():
    try:
        data = get_department_report(
            **_report_filters()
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