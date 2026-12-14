from datetime import date
from decimal import Decimal, InvalidOperation

from ..extensions import db
from ..models import (
    AuditLog,
    Category,
    Department,
    Project,
    Transaction,
)


ALLOWED_TRANSACTION_TYPES = {
    "REVENUE",
    "EXPENSE",
}

ALLOWED_PAYMENT_STATUSES = {
    "PENDING",
    "PAID",
    "PARTIALLY_PAID",
    "OVERDUE",
    "CANCELLED",
}

ALLOWED_APPROVAL_STATUSES = {
    "PENDING",
    "APPROVED",
    "REJECTED",
    "VOID",
}


def _parse_date(value, field_name):
    if value is None or value == "":
        return None

    if isinstance(value, date):
        return value

    if not isinstance(value, str):
        raise ValueError(
            f"{field_name} must be a valid date."
        )

    try:
        return date.fromisoformat(value)
    except ValueError:
        raise ValueError(
            f"{field_name} must use YYYY-MM-DD format."
        )


def _parse_amount(value, field_name, allow_zero=False):
    if value is None or value == "":
        if allow_zero:
            return Decimal("0.00")

        raise ValueError(
            f"{field_name} is required."
        )

    try:
        amount = Decimal(str(value))
    except (InvalidOperation, ValueError):
        raise ValueError(
            f"{field_name} must be a valid number."
        )

    if allow_zero:
        if amount < 0:
            raise ValueError(
                f"{field_name} cannot be negative."
            )
    else:
        if amount <= 0:
            raise ValueError(
                f"{field_name} must be greater than zero."
            )

    return amount.quantize(
        Decimal("0.01")
    )


def _validate_transaction_type(transaction_type):
    if transaction_type not in ALLOWED_TRANSACTION_TYPES:
        raise ValueError(
            "Invalid transaction type."
        )


def _validate_payment_status(payment_status):
    if payment_status not in ALLOWED_PAYMENT_STATUSES:
        raise ValueError(
            "Invalid payment status."
        )


def _validate_approval_status(approval_status):
    if approval_status not in ALLOWED_APPROVAL_STATUSES:
        raise ValueError(
            "Invalid approval status."
        )


def _validate_category(
    category_id,
    transaction_type,
):
    if category_id is None:
        raise ValueError(
            "Category is required."
        )

    try:
        category_id = int(category_id)
    except (TypeError, ValueError):
        raise ValueError(
            "Category ID must be a valid number."
        )

    category = db.session.get(
        Category,
        category_id,
    )

    if not category:
        raise ValueError(
            "Category not found."
        )

    if not category.is_active:
        raise ValueError(
            "Selected category is inactive."
        )

    if category.category_type != transaction_type:
        raise ValueError(
            f"Category type {category.category_type} "
            f"is not compatible with "
            f"{transaction_type} transaction."
        )

    return category.id


def _validate_project(project_id):
    if project_id is None:
        return None

    try:
        project_id = int(project_id)
    except (TypeError, ValueError):
        raise ValueError(
            "Project ID must be a valid number."
        )

    project = db.session.get(
        Project,
        project_id,
    )

    if not project:
        raise ValueError(
            "Project not found."
        )

    if not project.is_active:
        raise ValueError(
            "Selected project is inactive."
        )

    return project.id


def _validate_department(department_id):
    if department_id is None:
        return None

    try:
        department_id = int(department_id)
    except (TypeError, ValueError):
        raise ValueError(
            "Department ID must be a valid number."
        )

    department = db.session.get(
        Department,
        department_id,
    )

    if not department:
        raise ValueError(
            "Department not found."
        )

    if not department.is_active:
        raise ValueError(
            "Selected department is inactive."
        )

    return department.id


def _validate_transaction_date(transaction_date):
    parsed_date = _parse_date(
        transaction_date,
        "Transaction date",
    )

    if parsed_date is None:
        raise ValueError(
            "Transaction date is required."
        )

    return parsed_date


def _validate_payment_date(
    payment_date,
    transaction_date,
):
    parsed_payment_date = _parse_date(
        payment_date,
        "Payment date",
    )

    if (
        parsed_payment_date is not None
        and transaction_date is not None
        and parsed_payment_date < transaction_date
    ):
        raise ValueError(
            "Payment date cannot be before transaction date."
        )

    return parsed_payment_date


def _calculate_net_amount(
    amount,
    tax_amount,
    transaction_type,
):
    if transaction_type == "REVENUE":
        net_amount = amount - tax_amount
    else:
        net_amount = amount + tax_amount

    if net_amount < 0:
        raise ValueError(
            "Tax amount cannot exceed revenue amount."
        )

    return net_amount.quantize(
        Decimal("0.01")
    )


def create_transaction(
    *,
    transaction_number,
    transaction_type,
    transaction_date,
    description,
    amount,
    tax_amount=0,
    currency="PKR",
    category_id=None,
    project_id=None,
    department_id=None,
    payment_status="PENDING",
    payment_date=None,
    approval_status="PENDING",
    reference_number=None,
    notes=None,
    created_by=None,
    ip_address=None,
    user_agent=None,
):
    transaction_number = (
        transaction_number.strip()
        if isinstance(transaction_number, str)
        else ""
    )

    description = (
        description.strip()
        if isinstance(description, str)
        else ""
    )

    currency = (
        currency.strip().upper()
        if isinstance(currency, str)
        else "PKR"
    )

    if not transaction_number:
        raise ValueError(
            "Transaction number is required."
        )

    if not description:
        raise ValueError(
            "Transaction description is required."
        )

    if not currency:
        raise ValueError(
            "Currency is required."
        )

    _validate_transaction_type(
        transaction_type
    )

    _validate_payment_status(
        payment_status
    )

    _validate_approval_status(
        approval_status
    )

    parsed_transaction_date = (
        _validate_transaction_date(
            transaction_date
        )
    )

    amount = _parse_amount(
        amount,
        "Amount",
    )

    tax_amount = _parse_amount(
        tax_amount,
        "Tax amount",
        allow_zero=True,
    )

    net_amount = _calculate_net_amount(
        amount,
        tax_amount,
        transaction_type,
    )

    parsed_payment_date = _validate_payment_date(
        payment_date,
        parsed_transaction_date,
    )

    category_id = _validate_category(
        category_id,
        transaction_type,
    )

    project_id = _validate_project(
        project_id
    )

    department_id = _validate_department(
        department_id
    )

    existing = (
        Transaction.query
        .filter_by(
            transaction_number=transaction_number
        )
        .first()
    )

    if existing:
        raise ValueError(
            "A transaction with this number already exists."
        )

    transaction = Transaction(
        transaction_number=transaction_number,
        transaction_type=transaction_type,
        transaction_date=parsed_transaction_date,
        description=description,
        amount=amount,
        tax_amount=tax_amount,
        net_amount=net_amount,
        currency=currency,
        category_id=category_id,
        project_id=project_id,
        department_id=department_id,
        payment_status=payment_status,
        payment_date=parsed_payment_date,
        approval_status=approval_status,
        reference_number=(
            reference_number.strip()
            if isinstance(reference_number, str)
            else None
        ),
        notes=(
            notes.strip()
            if isinstance(notes, str)
            else None
        ),
        created_by=created_by,
        updated_by=created_by,
    )

    db.session.add(transaction)
    db.session.flush()

    db.session.add(
        AuditLog(
            user_id=created_by,
            action="TRANSACTION_CREATED",
            resource_type="TRANSACTION",
            resource_id=str(transaction.id),
            description=(
                f"Transaction "
                f"{transaction.transaction_number} "
                f"was created."
            ),
            new_values=transaction.to_dict(),
            ip_address=ip_address,
            user_agent=user_agent,
        )
    )

    db.session.commit()

    return transaction


def get_transactions():
    return (
        Transaction.query
        .order_by(
            Transaction.transaction_date.desc(),
            Transaction.id.desc(),
        )
        .all()
    )


def get_transaction_by_id(transaction_id):
    return db.session.get(
        Transaction,
        transaction_id,
    )


def update_transaction(
    *,
    transaction,
    transaction_number=None,
    transaction_type=None,
    transaction_date=None,
    description=None,
    amount=None,
    tax_amount=None,
    currency=None,
    category_id=None,
    project_id=None,
    department_id=None,
    payment_status=None,
    payment_date=None,
    approval_status=None,
    reference_number=None,
    notes=None,
    updated_by=None,
    ip_address=None,
    user_agent=None,
):
    old_values = transaction.to_dict()

    effective_type = (
        transaction_type
        if transaction_type is not None
        else transaction.transaction_type
    )

    _validate_transaction_type(
        effective_type
    )

    if transaction_number is not None:
        if not isinstance(
            transaction_number,
            str,
        ):
            raise ValueError(
                "Transaction number must be text."
            )

        transaction_number = (
            transaction_number.strip()
        )

        if not transaction_number:
            raise ValueError(
                "Transaction number cannot be empty."
            )

        existing = (
            Transaction.query
            .filter(
                Transaction.transaction_number
                == transaction_number,
                Transaction.id
                != transaction.id,
            )
            .first()
        )

        if existing:
            raise ValueError(
                "A transaction with this number already exists."
            )

        transaction.transaction_number = (
            transaction_number
        )

    if transaction_type is not None:
        transaction.transaction_type = (
            transaction_type
        )

    if transaction_date is not None:
        transaction.transaction_date = (
            _validate_transaction_date(
                transaction_date
            )
        )

    if description is not None:
        if not isinstance(description, str):
            raise ValueError(
                "Description must be text."
            )

        description = description.strip()

        if not description:
            raise ValueError(
                "Description cannot be empty."
            )

        transaction.description = description

    if amount is not None:
        transaction.amount = _parse_amount(
            amount,
            "Amount",
        )

    if tax_amount is not None:
        transaction.tax_amount = _parse_amount(
            tax_amount,
            "Tax amount",
            allow_zero=True,
        )

    if currency is not None:
        if not isinstance(currency, str):
            raise ValueError(
                "Currency must be text."
            )

        currency = currency.strip().upper()

        if not currency:
            raise ValueError(
                "Currency cannot be empty."
            )

        transaction.currency = currency

    if category_id is not None:
        transaction.category_id = (
            _validate_category(
                category_id,
                effective_type,
            )
        )

    elif transaction_type is not None:
        transaction.category_id = (
            _validate_category(
                transaction.category_id,
                effective_type,
            )
        )

    if project_id is not None:
        transaction.project_id = (
            _validate_project(
                project_id
            )
        )

    if department_id is not None:
        transaction.department_id = (
            _validate_department(
                department_id
            )
        )

    if payment_status is not None:
        _validate_payment_status(
            payment_status
        )
        transaction.payment_status = (
            payment_status
        )

    if payment_date is not None:
        transaction.payment_date = (
            _validate_payment_date(
                payment_date,
                transaction.transaction_date,
            )
        )

    if approval_status is not None:
        _validate_approval_status(
            approval_status
        )
        transaction.approval_status = (
            approval_status
        )

    if reference_number is not None:
        transaction.reference_number = (
            reference_number.strip()
            if isinstance(
                reference_number,
                str,
            )
            else None
        )

    if notes is not None:
        transaction.notes = (
            notes.strip()
            if isinstance(notes, str)
            else None
        )

    transaction.net_amount = (
        _calculate_net_amount(
            transaction.amount,
            transaction.tax_amount,
            transaction.transaction_type,
        )
    )

    transaction.updated_by = updated_by

    new_values = transaction.to_dict()

    db.session.add(
        AuditLog(
            user_id=updated_by,
            action="TRANSACTION_UPDATED",
            resource_type="TRANSACTION",
            resource_id=str(transaction.id),
            description=(
                f"Transaction "
                f"{transaction.transaction_number} "
                f"was updated."
            ),
            old_values=old_values,
            new_values=new_values,
            ip_address=ip_address,
            user_agent=user_agent,
        )
    )

    db.session.commit()

    return transaction


def approve_transaction(
    *,
    transaction,
    performed_by,
    ip_address=None,
    user_agent=None,
):
    if transaction.approval_status == "VOID":
        raise ValueError(
            "A void transaction cannot be approved."
        )

    if transaction.approval_status == "APPROVED":
        raise ValueError(
            "Transaction is already approved."
        )

    old_status = transaction.approval_status

    transaction.approval_status = "APPROVED"
    transaction.updated_by = performed_by.id

    db.session.add(
        AuditLog(
            user_id=performed_by.id,
            action="TRANSACTION_APPROVED",
            resource_type="TRANSACTION",
            resource_id=str(transaction.id),
            description=(
                f"Transaction "
                f"{transaction.transaction_number} "
                f"was approved."
            ),
            old_values={
                "approval_status": old_status,
            },
            new_values={
                "approval_status": "APPROVED",
            },
            ip_address=ip_address,
            user_agent=user_agent,
        )
    )

    db.session.commit()

    return transaction


def reject_transaction(
    *,
    transaction,
    performed_by,
    ip_address=None,
    user_agent=None,
):
    if transaction.approval_status == "VOID":
        raise ValueError(
            "A void transaction cannot be rejected."
        )

    old_status = transaction.approval_status

    transaction.approval_status = "REJECTED"
    transaction.updated_by = performed_by.id

    db.session.add(
        AuditLog(
            user_id=performed_by.id,
            action="TRANSACTION_REJECTED",
            resource_type="TRANSACTION",
            resource_id=str(transaction.id),
            description=(
                f"Transaction "
                f"{transaction.transaction_number} "
                f"was rejected."
            ),
            old_values={
                "approval_status": old_status,
            },
            new_values={
                "approval_status": "REJECTED",
            },
            ip_address=ip_address,
            user_agent=user_agent,
        )
    )

    db.session.commit()

    return transaction


def void_transaction(
    *,
    transaction,
    performed_by,
    ip_address=None,
    user_agent=None,
):
    if transaction.approval_status == "VOID":
        raise ValueError(
            "Transaction is already void."
        )

    old_status = transaction.approval_status

    transaction.approval_status = "VOID"
    transaction.updated_by = performed_by.id

    db.session.add(
        AuditLog(
            user_id=performed_by.id,
            action="TRANSACTION_VOIDED",
            resource_type="TRANSACTION",
            resource_id=str(transaction.id),
            description=(
                f"Transaction "
                f"{transaction.transaction_number} "
                f"was voided."
            ),
            old_values={
                "approval_status": old_status,
            },
            new_values={
                "approval_status": "VOID",
            },
            ip_address=ip_address,
            user_agent=user_agent,
        )
    )

    db.session.commit()

    return transaction


def change_payment_status(
    *,
    transaction,
    payment_status,
    performed_by,
    payment_date=None,
    ip_address=None,
    user_agent=None,
):
    _validate_payment_status(
        payment_status
    )

    old_status = transaction.payment_status

    parsed_payment_date = _validate_payment_date(
        payment_date,
        transaction.transaction_date,
    )

    transaction.payment_status = (
        payment_status
    )

    if parsed_payment_date is not None:
        transaction.payment_date = (
            parsed_payment_date
        )
    elif payment_status == "PAID":
        transaction.payment_date = date.today()

    transaction.updated_by = performed_by.id

    db.session.add(
        AuditLog(
            user_id=performed_by.id,
            action="PAYMENT_STATUS_CHANGED",
            resource_type="TRANSACTION",
            resource_id=str(transaction.id),
            description=(
                f"Transaction "
                f"{transaction.transaction_number} "
                f"payment status changed from "
                f"{old_status} to "
                f"{payment_status}."
            ),
            old_values={
                "payment_status": old_status,
            },
            new_values={
                "payment_status": payment_status,
                "payment_date": (
                    transaction.payment_date.isoformat()
                    if transaction.payment_date
                    else None
                ),
            },
            ip_address=ip_address,
            user_agent=user_agent,
        )
    )

    db.session.commit()

    return transaction