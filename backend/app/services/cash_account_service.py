from decimal import Decimal, InvalidOperation

from ..extensions import db
from ..models import AuditLog, CashAccount


ALLOWED_ACCOUNT_TYPES = {
    "BANK",
    "CASH",
    "PETTY_CASH",
    "OTHER",
}


def _parse_amount(value, field_name):
    if value is None or value == "":
        return Decimal("0.00")

    try:
        amount = Decimal(str(value))
    except (InvalidOperation, ValueError):
        raise ValueError(
            f"{field_name} must be a valid number."
        )

    return amount.quantize(
        Decimal("0.01")
    )


def _validate_account_type(account_type):
    if account_type not in ALLOWED_ACCOUNT_TYPES:
        raise ValueError(
            "Invalid cash account type."
        )


def create_cash_account(
    *,
    name,
    account_number=None,
    account_type="BANK",
    bank_name=None,
    currency="PKR",
    opening_balance=0,
    current_balance=None,
    notes=None,
    created_by=None,
    ip_address=None,
    user_agent=None,
):
    name = (
        name.strip()
        if isinstance(name, str)
        else ""
    )

    if not name:
        raise ValueError(
            "Cash account name is required."
        )

    _validate_account_type(
        account_type
    )

    currency = (
        currency.strip().upper()
        if isinstance(currency, str)
        else "PKR"
    )

    if not currency:
        raise ValueError(
            "Currency is required."
        )

    opening_balance = _parse_amount(
        opening_balance,
        "Opening balance",
    )

    if current_balance is None:
        current_balance = opening_balance
    else:
        current_balance = _parse_amount(
            current_balance,
            "Current balance",
        )

    existing_name = (
        CashAccount.query
        .filter_by(name=name)
        .first()
    )

    if existing_name:
        raise ValueError(
            "A cash account with this name already exists."
        )

    if account_number:
        existing_number = (
            CashAccount.query
            .filter_by(
                account_number=account_number.strip()
            )
            .first()
        )

        if existing_number:
            raise ValueError(
                "A cash account with this account number already exists."
            )

    account = CashAccount(
        name=name,
        account_number=(
            account_number.strip()
            if isinstance(account_number, str)
            and account_number.strip()
            else None
        ),
        account_type=account_type,
        bank_name=(
            bank_name.strip()
            if isinstance(bank_name, str)
            else None
        ),
        currency=currency,
        opening_balance=opening_balance,
        current_balance=current_balance,
        is_active=True,
        notes=(
            notes.strip()
            if isinstance(notes, str)
            else None
        ),
    )

    db.session.add(account)
    db.session.flush()

    db.session.add(
        AuditLog(
            user_id=created_by,
            action="CASH_ACCOUNT_CREATED",
            resource_type="CASH_ACCOUNT",
            resource_id=str(account.id),
            description=(
                f"Cash account {account.name} was created."
            ),
            new_values=account.to_dict(),
            ip_address=ip_address,
            user_agent=user_agent,
        )
    )

    db.session.commit()

    return account


def get_cash_accounts():
    return (
        CashAccount.query
        .order_by(CashAccount.id.desc())
        .all()
    )


def get_cash_account_by_id(account_id):
    return db.session.get(
        CashAccount,
        account_id,
    )


def update_cash_account(
    *,
    account,
    name=None,
    account_number=None,
    account_type=None,
    bank_name=None,
    currency=None,
    opening_balance=None,
    current_balance=None,
    notes=None,
    is_active=None,
    updated_by=None,
    ip_address=None,
    user_agent=None,
):
    old_values = account.to_dict()

    if name is not None:
        if not isinstance(name, str):
            raise ValueError(
                "Account name must be text."
            )

        name = name.strip()

        if not name:
            raise ValueError(
                "Account name cannot be empty."
            )

        existing = (
            CashAccount.query
            .filter(
                CashAccount.name == name,
                CashAccount.id != account.id,
            )
            .first()
        )

        if existing:
            raise ValueError(
                "A cash account with this name already exists."
            )

        account.name = name

    if account_number is not None:
        account_number = (
            account_number.strip()
            if isinstance(account_number, str)
            else ""
        )

        if account_number:
            existing = (
                CashAccount.query
                .filter(
                    CashAccount.account_number
                    == account_number,
                    CashAccount.id != account.id,
                )
                .first()
            )

            if existing:
                raise ValueError(
                    "A cash account with this account number already exists."
                )

            account.account_number = account_number
        else:
            account.account_number = None

    if account_type is not None:
        _validate_account_type(
            account_type
        )
        account.account_type = account_type

    if bank_name is not None:
        account.bank_name = (
            bank_name.strip()
            if isinstance(bank_name, str)
            else None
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

        account.currency = currency

    if opening_balance is not None:
        account.opening_balance = _parse_amount(
            opening_balance,
            "Opening balance",
        )

    if current_balance is not None:
        account.current_balance = _parse_amount(
            current_balance,
            "Current balance",
        )

    if notes is not None:
        account.notes = (
            notes.strip()
            if isinstance(notes, str)
            else None
        )

    if is_active is not None:
        account.is_active = bool(
            is_active
        )

    new_values = account.to_dict()

    db.session.add(
        AuditLog(
            user_id=updated_by,
            action="CASH_ACCOUNT_UPDATED",
            resource_type="CASH_ACCOUNT",
            resource_id=str(account.id),
            description=(
                f"Cash account {account.name} was updated."
            ),
            old_values=old_values,
            new_values=new_values,
            ip_address=ip_address,
            user_agent=user_agent,
        )
    )

    db.session.commit()

    return account


def set_cash_account_active_status(
    *,
    account,
    is_active,
    performed_by,
    ip_address=None,
    user_agent=None,
):
    old_status = account.is_active

    account.is_active = is_active

    action = (
        "CASH_ACCOUNT_ACTIVATED"
        if is_active
        else "CASH_ACCOUNT_DEACTIVATED"
    )

    db.session.add(
        AuditLog(
            user_id=performed_by.id,
            action=action,
            resource_type="CASH_ACCOUNT",
            resource_id=str(account.id),
            description=(
                f"Cash account {account.name} was "
                f"{'activated' if is_active else 'deactivated'}."
            ),
            old_values={
                "is_active": old_status,
            },
            new_values={
                "is_active": is_active,
            },
            ip_address=ip_address,
            user_agent=user_agent,
        )
    )

    db.session.commit()

    return account