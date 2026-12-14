from flask import Blueprint, g, jsonify, request

from ..middleware.auth import roles_required
from ..services.cash_account_service import (
    create_cash_account,
    get_cash_account_by_id,
    get_cash_accounts,
    set_cash_account_active_status,
    update_cash_account,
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


cash_accounts_bp = Blueprint(
    "cash_accounts",
    __name__,
)


def request_context():
    return {
        "ip_address": request.remote_addr,
        "user_agent": request.headers.get(
            "User-Agent"
        ),
    }


@cash_accounts_bp.get("")
@roles_required(*MANAGEMENT_ROLES)
def list_cash_accounts():
    accounts = get_cash_accounts()

    return jsonify({
        "success": True,
        "data": [
            account.to_dict()
            for account in accounts
        ],
    }), 200


@cash_accounts_bp.get("/<int:account_id>")
@roles_required(*MANAGEMENT_ROLES)
def get_cash_account(account_id):
    account = get_cash_account_by_id(
        account_id
    )

    if not account:
        return jsonify({
            "success": False,
            "message": "Cash account not found.",
        }), 404

    return jsonify({
        "success": True,
        "data": account.to_dict(),
    }), 200


@cash_accounts_bp.post("")
@roles_required(*WRITE_ROLES)
def create_new_cash_account():
    data = request.get_json(
        silent=True
    ) or {}

    try:
        account = create_cash_account(
            name=data.get(
                "name",
                "",
            ),
            account_number=data.get(
                "account_number"
            ),
            account_type=data.get(
                "account_type",
                "BANK",
            ),
            bank_name=data.get(
                "bank_name"
            ),
            currency=data.get(
                "currency",
                "PKR",
            ),
            opening_balance=data.get(
                "opening_balance",
                0,
            ),
            current_balance=data.get(
                "current_balance"
            ),
            notes=data.get(
                "notes"
            ),
            created_by=g.current_user.id,
            **request_context(),
        )

        return jsonify({
            "success": True,
            "message": (
                "Cash account created successfully."
            ),
            "data": account.to_dict(),
        }), 201

    except ValueError as exc:
        return jsonify({
            "success": False,
            "message": str(exc),
        }), 400


@cash_accounts_bp.patch(
    "/<int:account_id>"
)
@roles_required(*WRITE_ROLES)
def update_existing_cash_account(
    account_id,
):
    account = get_cash_account_by_id(
        account_id
    )

    if not account:
        return jsonify({
            "success": False,
            "message": "Cash account not found.",
        }), 404

    data = request.get_json(
        silent=True
    ) or {}

    try:
        account = update_cash_account(
            account=account,
            name=data.get("name"),
            account_number=data.get(
                "account_number"
            ),
            account_type=data.get(
                "account_type"
            ),
            bank_name=data.get(
                "bank_name"
            ),
            currency=data.get(
                "currency"
            ),
            opening_balance=data.get(
                "opening_balance"
            ),
            current_balance=data.get(
                "current_balance"
            ),
            notes=data.get(
                "notes"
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
                "Cash account updated successfully."
            ),
            "data": account.to_dict(),
        }), 200

    except ValueError as exc:
        return jsonify({
            "success": False,
            "message": str(exc),
        }), 400


@cash_accounts_bp.post(
    "/<int:account_id>/activate"
)
@roles_required(*WRITE_ROLES)
def activate_cash_account(account_id):
    account = get_cash_account_by_id(
        account_id
    )

    if not account:
        return jsonify({
            "success": False,
            "message": "Cash account not found.",
        }), 404

    account = set_cash_account_active_status(
        account=account,
        is_active=True,
        performed_by=g.current_user,
        **request_context(),
    )

    return jsonify({
        "success": True,
        "message": (
            "Cash account activated successfully."
        ),
        "data": account.to_dict(),
    }), 200


@cash_accounts_bp.post(
    "/<int:account_id>/deactivate"
)
@roles_required(*WRITE_ROLES)
def deactivate_cash_account(account_id):
    account = get_cash_account_by_id(
        account_id
    )

    if not account:
        return jsonify({
            "success": False,
            "message": "Cash account not found.",
        }), 404

    account = set_cash_account_active_status(
        account=account,
        is_active=False,
        performed_by=g.current_user,
        **request_context(),
    )

    return jsonify({
        "success": True,
        "message": (
            "Cash account deactivated successfully."
        ),
        "data": account.to_dict(),
    }), 200