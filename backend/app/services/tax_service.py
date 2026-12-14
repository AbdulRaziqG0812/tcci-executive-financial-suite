from datetime import date
from decimal import Decimal, InvalidOperation

from sqlalchemy import func

from ..extensions import db
from ..models import AuditLog, TaxSetting, Transaction


ALLOWED_TAX_TYPES = {
    "INCOME_TAX",
    "SALES_TAX",
    "WITHHOLDING_TAX",
    "OTHER",
}


def _parse_decimal(value, field_name):
    try:
        result = Decimal(str(value))
    except (InvalidOperation, ValueError, TypeError):
        raise ValueError(
            f"{field_name} must be a valid number."
        )

    return result.quantize(
        Decimal("0.01")
    )


def _parse_date(value, field_name):
    if value is None or value == "":
        return None

    if isinstance(value, date):
        return value

    try:
        return date.fromisoformat(
            str(value)
        )
    except ValueError:
        raise ValueError(
            f"{field_name} must use YYYY-MM-DD format."
        )


def _validate_tax_type(tax_type):
    if tax_type not in ALLOWED_TAX_TYPES:
        raise ValueError(
            "Invalid tax type."
        )


def _validate_rate(rate):
    rate = _parse_decimal(
        rate,
        "Tax rate",
    )

    if rate < Decimal("0"):
        raise ValueError(
            "Tax rate cannot be negative."
        )

    if rate > Decimal("100"):
        raise ValueError(
            "Tax rate cannot exceed 100%."
        )

    return rate


def _validate_dates(
    effective_from,
    effective_to,
):
    if (
        effective_from
        and effective_to
        and effective_from > effective_to
    ):
        raise ValueError(
            "Effective from date cannot be after effective to date."
        )


def create_tax_setting(
    *,
    name,
    tax_type,
    rate,
    jurisdiction=None,
    effective_from=None,
    effective_to=None,
    is_active=True,
    description=None,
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
            "Tax setting name is required."
        )

    _validate_tax_type(
        tax_type
    )

    rate = _validate_rate(rate)

    effective_from = _parse_date(
        effective_from,
        "Effective from",
    )

    effective_to = _parse_date(
        effective_to,
        "Effective to",
    )

    _validate_dates(
        effective_from,
        effective_to,
    )

    existing = (
        TaxSetting.query
        .filter_by(name=name)
        .first()
    )

    if existing:
        raise ValueError(
            "A tax setting with this name already exists."
        )

    setting = TaxSetting(
        name=name,
        tax_type=tax_type,
        rate=rate,
        jurisdiction=(
            jurisdiction.strip()
            if isinstance(jurisdiction, str)
            else None
        ),
        effective_from=effective_from,
        effective_to=effective_to,
        is_active=bool(is_active),
        description=(
            description.strip()
            if isinstance(description, str)
            else None
        ),
    )

    db.session.add(setting)
    db.session.flush()

    db.session.add(
        AuditLog(
            user_id=created_by,
            action="TAX_SETTING_CREATED",
            resource_type="TAX_SETTING",
            resource_id=str(setting.id),
            description=(
                f"Tax setting {setting.name} was created."
            ),
            new_values=setting.to_dict(),
            ip_address=ip_address,
            user_agent=user_agent,
        )
    )

    db.session.commit()

    return setting


def get_tax_settings():
    return (
        TaxSetting.query
        .order_by(TaxSetting.id.desc())
        .all()
    )


def get_tax_setting_by_id(
    tax_setting_id
):
    return db.session.get(
        TaxSetting,
        tax_setting_id,
    )


def update_tax_setting(
    *,
    setting,
    name=None,
    tax_type=None,
    rate=None,
    jurisdiction=None,
    effective_from=None,
    effective_to=None,
    is_active=None,
    description=None,
    updated_by=None,
    ip_address=None,
    user_agent=None,
):
    old_values = setting.to_dict()

    if name is not None:
        if not isinstance(name, str):
            raise ValueError(
                "Tax setting name must be text."
            )

        name = name.strip()

        if not name:
            raise ValueError(
                "Tax setting name cannot be empty."
            )

        existing = (
            TaxSetting.query
            .filter(
                TaxSetting.name == name,
                TaxSetting.id != setting.id,
            )
            .first()
        )

        if existing:
            raise ValueError(
                "A tax setting with this name already exists."
            )

        setting.name = name

    if tax_type is not None:
        _validate_tax_type(
            tax_type
        )
        setting.tax_type = tax_type

    if rate is not None:
        setting.rate = _validate_rate(
            rate
        )

    if effective_from is not None:
        setting.effective_from = _parse_date(
            effective_from,
            "Effective from",
        )

    if effective_to is not None:
        setting.effective_to = _parse_date(
            effective_to,
            "Effective to",
        )

    _validate_dates(
        setting.effective_from,
        setting.effective_to,
    )

    if jurisdiction is not None:
        setting.jurisdiction = (
            jurisdiction.strip()
            if isinstance(jurisdiction, str)
            else None
        )

    if is_active is not None:
        setting.is_active = bool(
            is_active
        )

    if description is not None:
        setting.description = (
            description.strip()
            if isinstance(description, str)
            else None
        )

    db.session.add(
        AuditLog(
            user_id=updated_by,
            action="TAX_SETTING_UPDATED",
            resource_type="TAX_SETTING",
            resource_id=str(setting.id),
            description=(
                f"Tax setting {setting.name} was updated."
            ),
            old_values=old_values,
            new_values=setting.to_dict(),
            ip_address=ip_address,
            user_agent=user_agent,
        )
    )

    db.session.commit()

    return setting


def set_tax_setting_active_status(
    *,
    setting,
    is_active,
    performed_by,
    ip_address=None,
    user_agent=None,
):
    old_status = setting.is_active

    setting.is_active = is_active

    action = (
        "TAX_SETTING_ACTIVATED"
        if is_active
        else "TAX_SETTING_DEACTIVATED"
    )

    db.session.add(
        AuditLog(
            user_id=performed_by.id,
            action=action,
            resource_type="TAX_SETTING",
            resource_id=str(setting.id),
            description=(
                f"Tax setting {setting.name} was "
                f"{'activated' if is_active else 'deactivated'}."
            ),
            old_values={
                "is_active": old_status
            },
            new_values={
                "is_active": is_active
            },
            ip_address=ip_address,
            user_agent=user_agent,
        )
    )

    db.session.commit()

    return setting


def calculate_tax_summary(
    *,
    start_date=None,
    end_date=None,
):
    query = Transaction.query.filter(
        Transaction.approval_status == "APPROVED"
    )

    if start_date:
        query = query.filter(
            Transaction.transaction_date
            >= start_date
        )

    if end_date:
        query = query.filter(
            Transaction.transaction_date
            <= end_date
        )

    revenue = Decimal(
        str(
            query.with_entities(
                func.coalesce(
                    func.sum(
                        Transaction.amount
                    ),
                    0,
                )
            )
            .filter(
                Transaction.transaction_type
                == "REVENUE"
            )
            .scalar()
            or 0
        )
    )

    expenses = Decimal(
        str(
            query.with_entities(
                func.coalesce(
                    func.sum(
                        Transaction.amount
                    ),
                    0,
                )
            )
            .filter(
                Transaction.transaction_type
                == "EXPENSE"
            )
            .scalar()
            or 0
        )
    )

    revenue_tax = Decimal(
        str(
            query.with_entities(
                func.coalesce(
                    func.sum(
                        Transaction.tax_amount
                    ),
                    0,
                )
            )
            .filter(
                Transaction.transaction_type
                == "REVENUE"
            )
            .scalar()
            or 0
        )
    )

    expense_tax = Decimal(
        str(
            query.with_entities(
                func.coalesce(
                    func.sum(
                        Transaction.tax_amount
                    ),
                    0,
                )
            )
            .filter(
                Transaction.transaction_type
                == "EXPENSE"
            )
            .scalar()
            or 0
        )
    )

    total_tax = (
        revenue_tax + expense_tax
    )

    profit_before_tax = (
        revenue - expenses
    )

    if revenue > 0:
        effective_tax_rate = (
            total_tax
            / revenue
        ) * Decimal("100")
    else:
        effective_tax_rate = Decimal("0")

    active_settings = (
        TaxSetting.query
        .filter(
            TaxSetting.is_active.is_(True)
        )
        .order_by(
            TaxSetting.id.desc()
        )
        .all()
    )

    return {
        "currency": "PKR",
        "period": {
            "start_date": (
                start_date.isoformat()
                if start_date
                else None
            ),
            "end_date": (
                end_date.isoformat()
                if end_date
                else None
            ),
        },
        "revenue": float(
            revenue
        ),
        "expenses": float(
            expenses
        ),
        "profit_before_tax": float(
            profit_before_tax
        ),
        "tax_collected": float(
            revenue_tax
        ),
        "tax_on_expenses": float(
            expense_tax
        ),
        "total_tax": float(
            total_tax
        ),
        "effective_tax_rate": float(
            effective_tax_rate.quantize(
                Decimal("0.01")
            )
        ),
        "active_tax_settings": [
            setting.to_dict()
            for setting in active_settings
        ],
    }


def get_tax_transactions(
    *,
    start_date=None,
    end_date=None,
):
    query = (
        Transaction.query
        .filter(
            Transaction.approval_status
            == "APPROVED",
            Transaction.tax_amount > 0,
        )
        .order_by(
            Transaction.transaction_date.desc()
        )
    )

    if start_date:
        query = query.filter(
            Transaction.transaction_date
            >= start_date
        )

    if end_date:
        query = query.filter(
            Transaction.transaction_date
            <= end_date
        )

    return query.all()