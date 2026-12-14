from flask import Blueprint, g, jsonify, request

from ..middleware.auth import roles_required
from ..services.transaction_service import (
    approve_transaction,
    change_payment_status,
    create_transaction,
    get_transaction_by_id,
    get_transactions,
    reject_transaction,
    update_transaction,
    void_transaction,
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

APPROVAL_ROLES = (
    "CEO",
    "CFO",
    "ADMIN",
)


transactions_bp = Blueprint(
    "transactions",
    __name__,
)


def request_context():
    return {
        "ip_address": request.remote_addr,
        "user_agent": request.headers.get(
            "User-Agent"
        ),
    }


@transactions_bp.get("")
@roles_required(*MANAGEMENT_ROLES)
def list_transactions():
    transactions = get_transactions()

    return jsonify({
        "success": True,
        "data": [
            transaction.to_dict()
            for transaction in transactions
        ],
    }), 200


@transactions_bp.get("/<int:transaction_id>")
@roles_required(*MANAGEMENT_ROLES)
def get_transaction(transaction_id):
    transaction = get_transaction_by_id(
        transaction_id
    )

    if not transaction:
        return jsonify({
            "success": False,
            "message": "Transaction not found.",
        }), 404

    return jsonify({
        "success": True,
        "data": transaction.to_dict(),
    }), 200


@transactions_bp.post("")
@roles_required(*WRITE_ROLES)
def create_new_transaction():
    data = request.get_json(
        silent=True
    ) or {}

    try:
        transaction = create_transaction(
            transaction_number=data.get(
                "transaction_number",
                "",
            ),
            transaction_type=data.get(
                "transaction_type",
                "",
            ),
            transaction_date=data.get(
                "transaction_date"
            ),
            description=data.get(
                "description",
                "",
            ),
            amount=data.get(
                "amount"
            ),
            tax_amount=data.get(
                "tax_amount",
                0,
            ),
            currency=data.get(
                "currency",
                "PKR",
            ),
            category_id=data.get(
                "category_id"
            ),
            project_id=data.get(
                "project_id"
            ),
            department_id=data.get(
                "department_id"
            ),
            payment_status=data.get(
                "payment_status",
                "PENDING",
            ),
            payment_date=data.get(
                "payment_date"
            ),
            approval_status=data.get(
                "approval_status",
                "PENDING",
            ),
            reference_number=data.get(
                "reference_number"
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
                "Transaction created successfully."
            ),
            "data": transaction.to_dict(),
        }), 201

    except ValueError as exc:
        return jsonify({
            "success": False,
            "message": str(exc),
        }), 400


@transactions_bp.patch(
    "/<int:transaction_id>"
)
@roles_required(*WRITE_ROLES)
def update_existing_transaction(
    transaction_id,
):
    transaction = get_transaction_by_id(
        transaction_id
    )

    if not transaction:
        return jsonify({
            "success": False,
            "message": "Transaction not found.",
        }), 404

    data = request.get_json(
        silent=True
    ) or {}

    try:
        transaction = update_transaction(
            transaction=transaction,
            transaction_number=data.get(
                "transaction_number"
            ),
            transaction_type=data.get(
                "transaction_type"
            ),
            transaction_date=data.get(
                "transaction_date"
            ),
            description=data.get(
                "description"
            ),
            amount=data.get(
                "amount"
            ),
            tax_amount=data.get(
                "tax_amount"
            ),
            currency=data.get(
                "currency"
            ),
            category_id=data.get(
                "category_id"
            ),
            project_id=data.get(
                "project_id"
            ),
            department_id=data.get(
                "department_id"
            ),
            payment_status=data.get(
                "payment_status"
            ),
            payment_date=data.get(
                "payment_date"
            ),
            approval_status=data.get(
                "approval_status"
            ),
            reference_number=data.get(
                "reference_number"
            ),
            notes=data.get(
                "notes"
            ),
            updated_by=g.current_user.id,
            **request_context(),
        )

        return jsonify({
            "success": True,
            "message": (
                "Transaction updated successfully."
            ),
            "data": transaction.to_dict(),
        }), 200

    except ValueError as exc:
        return jsonify({
            "success": False,
            "message": str(exc),
        }), 400


@transactions_bp.post(
    "/<int:transaction_id>/approve"
)
@roles_required(*APPROVAL_ROLES)
def approve_existing_transaction(
    transaction_id,
):
    transaction = get_transaction_by_id(
        transaction_id
    )

    if not transaction:
        return jsonify({
            "success": False,
            "message": "Transaction not found.",
        }), 404

    try:
        transaction = approve_transaction(
            transaction=transaction,
            performed_by=g.current_user,
            **request_context(),
        )

        return jsonify({
            "success": True,
            "message": (
                "Transaction approved successfully."
            ),
            "data": transaction.to_dict(),
        }), 200

    except ValueError as exc:
        return jsonify({
            "success": False,
            "message": str(exc),
        }), 400


@transactions_bp.post(
    "/<int:transaction_id>/reject"
)
@roles_required(*APPROVAL_ROLES)
def reject_existing_transaction(
    transaction_id,
):
    transaction = get_transaction_by_id(
        transaction_id
    )

    if not transaction:
        return jsonify({
            "success": False,
            "message": "Transaction not found.",
        }), 404

    try:
        transaction = reject_transaction(
            transaction=transaction,
            performed_by=g.current_user,
            **request_context(),
        )

        return jsonify({
            "success": True,
            "message": (
                "Transaction rejected successfully."
            ),
            "data": transaction.to_dict(),
        }), 200

    except ValueError as exc:
        return jsonify({
            "success": False,
            "message": str(exc),
        }), 400


@transactions_bp.post(
    "/<int:transaction_id>/void"
)
@roles_required(*WRITE_ROLES)
def void_existing_transaction(
    transaction_id,
):
    transaction = get_transaction_by_id(
        transaction_id
    )

    if not transaction:
        return jsonify({
            "success": False,
            "message": "Transaction not found.",
        }), 404

    try:
        transaction = void_transaction(
            transaction=transaction,
            performed_by=g.current_user,
            **request_context(),
        )

        return jsonify({
            "success": True,
            "message": (
                "Transaction voided successfully."
            ),
            "data": transaction.to_dict(),
        }), 200

    except ValueError as exc:
        return jsonify({
            "success": False,
            "message": str(exc),
        }), 400


@transactions_bp.post(
    "/<int:transaction_id>/payment-status"
)
@roles_required(*WRITE_ROLES)
def update_transaction_payment_status(
    transaction_id,
):
    transaction = get_transaction_by_id(
        transaction_id
    )

    if not transaction:
        return jsonify({
            "success": False,
            "message": "Transaction not found.",
        }), 404

    data = request.get_json(
        silent=True
    ) or {}

    try:
        transaction = change_payment_status(
            transaction=transaction,
            payment_status=data.get(
                "payment_status",
                "",
            ),
            payment_date=data.get(
                "payment_date"
            ),
            performed_by=g.current_user,
            **request_context(),
        )

        return jsonify({
            "success": True,
            "message": (
                "Payment status updated successfully."
            ),
            "data": transaction.to_dict(),
        }), 200

    except ValueError as exc:
        return jsonify({
            "success": False,
            "message": str(exc),
        }), 400