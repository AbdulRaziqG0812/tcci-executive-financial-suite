from datetime import date

from flask import Blueprint, jsonify, request

from ..middleware.auth import roles_required
from ..services.tax_service import (
    calculate_tax_summary,
    get_tax_transactions,
)


tax_bp = Blueprint(
    "tax",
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


@tax_bp.get("/summary")
@roles_required(*READ_ROLES)
def tax_summary():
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

        summary = calculate_tax_summary(
            start_date=start_date,
            end_date=end_date,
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


@tax_bp.get("/transactions")
@roles_required(*READ_ROLES)
def tax_transactions():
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

        transactions = get_tax_transactions(
            start_date=start_date,
            end_date=end_date,
        )

        return jsonify({
            "success": True,
            "data": [
                transaction.to_dict()
                for transaction in transactions
            ],
        }), 200

    except ValueError as exc:
        return jsonify({
            "success": False,
            "message": str(exc),
        }), 400