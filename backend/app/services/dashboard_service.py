from datetime import datetime, time, timedelta
from decimal import Decimal

from sqlalchemy import and_, func, or_

from ..extensions import db
from ..models import (
    CashAccount,
    Department,
    Project,
    Transaction,
)


APPROVED_STATUS = "APPROVED"


def _decimal(value):
    if value is None:
        return Decimal("0.00")

    return Decimal(str(value))


def _number(value):
    value = _decimal(value)

    if value == value.to_integral_value():
        return int(value)

    return float(value)


def _parse_date(value, field_name):
    if not value:
        return None

    try:
        return datetime.strptime(
            value,
            "%Y-%m-%d",
        ).date()

    except ValueError:
        raise ValueError(
            f"{field_name} must use YYYY-MM-DD format."
        )


def _validate_dates(start_date, end_date):
    if (
        start_date
        and end_date
        and start_date > end_date
    ):
        raise ValueError(
            "start_date cannot be later than end_date."
        )


def _get_transaction_filters(
    start_date=None,
    end_date=None,
    department_id=None,
    project_id=None,
):
    filters = [
        Transaction.approval_status
        == APPROVED_STATUS
    ]

    if start_date:
        filters.append(
            Transaction.transaction_date
            >= start_date
        )

    if end_date:
        filters.append(
            Transaction.transaction_date
            <= end_date
        )

    if department_id:
        filters.append(
            Transaction.department_id
            == department_id
        )

    if project_id:
        filters.append(
            Transaction.project_id
            == project_id
        )

    return filters


def _get_summary(
    start_date=None,
    end_date=None,
    department_id=None,
    project_id=None,
):
    filters = _get_transaction_filters(
        start_date,
        end_date,
        department_id,
        project_id,
    )

    revenue = (
        db.session.query(
            func.coalesce(
                func.sum(Transaction.amount),
                0,
            )
        )
        .filter(
            and_(
                *filters,
                Transaction.transaction_type
                == "REVENUE",
            )
        )
        .scalar()
    )

    expenses = (
        db.session.query(
            func.coalesce(
                func.sum(Transaction.amount),
                0,
            )
        )
        .filter(
            and_(
                *filters,
                Transaction.transaction_type
                == "EXPENSE",
            )
        )
        .scalar()
    )

    revenue_tax = (
        db.session.query(
            func.coalesce(
                func.sum(
                    Transaction.tax_amount
                ),
                0,
            )
        )
        .filter(
            and_(
                *filters,
                Transaction.transaction_type
                == "REVENUE",
            )
        )
        .scalar()
    )

    expense_tax = (
        db.session.query(
            func.coalesce(
                func.sum(
                    Transaction.tax_amount
                ),
                0,
            )
        )
        .filter(
            and_(
                *filters,
                Transaction.transaction_type
                == "EXPENSE",
            )
        )
        .scalar()
    )

    revenue = _decimal(revenue)
    expenses = _decimal(expenses)
    revenue_tax = _decimal(revenue_tax)
    expense_tax = _decimal(expense_tax)

    net_profit = revenue - expenses

    if revenue > 0:
        profit_margin = (
            net_profit
            / revenue
            * Decimal("100")
        )
    else:
        profit_margin = Decimal("0.00")

    cash_balance = (
        db.session.query(
            func.coalesce(
                func.sum(
                    CashAccount.current_balance
                ),
                0,
            )
        )
        .filter(
            CashAccount.is_active.is_(True)
        )
        .scalar()
    )

    cash_balance = _decimal(
        cash_balance
    )

    total_tax = (
        revenue_tax + expense_tax
    )

    return {
        "revenue": _number(revenue),
        "expenses": _number(expenses),
        "net_profit": _number(net_profit),
        "profit_margin": round(
            float(profit_margin),
            2,
        ),
        "cash_balance": _number(
            cash_balance
        ),
        "tax": {
            "revenue_tax": _number(
                revenue_tax
            ),
            "expense_tax": _number(
                expense_tax
            ),
            "total_tax": _number(
                total_tax
            ),
        },
    }


def _get_project_financials(
    start_date=None,
    end_date=None,
    department_id=None,
    project_id=None,
):
    query = Project.query

    if department_id:
        query = query.filter(
            Project.department_id
            == department_id
        )

    if project_id:
        query = query.filter(
            Project.id == project_id
        )

    projects = (
        query
        .order_by(Project.id.asc())
        .all()
    )

    result = []

    for project in projects:
        revenue_filters = [
            Transaction.project_id
            == project.id,
            Transaction.approval_status
            == APPROVED_STATUS,
            Transaction.transaction_type
            == "REVENUE",
        ]

        expense_filters = [
            Transaction.project_id
            == project.id,
            Transaction.approval_status
            == APPROVED_STATUS,
            Transaction.transaction_type
            == "EXPENSE",
        ]

        if start_date:
            revenue_filters.append(
                Transaction.transaction_date
                >= start_date
            )

            expense_filters.append(
                Transaction.transaction_date
                >= start_date
            )

        if end_date:
            revenue_filters.append(
                Transaction.transaction_date
                <= end_date
            )

            expense_filters.append(
                Transaction.transaction_date
                <= end_date
            )

        revenue = (
            db.session.query(
                func.coalesce(
                    func.sum(
                        Transaction.amount
                    ),
                    0,
                )
            )
            .filter(
                and_(*revenue_filters)
            )
            .scalar()
        )

        expenses = (
            db.session.query(
                func.coalesce(
                    func.sum(
                        Transaction.amount
                    ),
                    0,
                )
            )
            .filter(
                and_(*expense_filters)
            )
            .scalar()
        )

        revenue = _decimal(revenue)
        expenses = _decimal(expenses)

        budget = _decimal(
            project.allocated_budget
        )

        remaining_budget = (
            budget - expenses
        )

        if budget > 0:
            utilization = (
                expenses
                / budget
                * Decimal("100")
            )
        else:
            utilization = Decimal("0.00")

        if utilization >= 100:
            alert = "CRITICAL"
        elif utilization >= 80:
            alert = "WARNING"
        else:
            alert = "HEALTHY"

        contribution = (
            revenue - expenses
        )

        result.append(
            {
                "id": project.id,
                "name": project.name,
                "code": project.code,
                "status": project.status,
                "department": (
                    project.department.name
                    if project.department
                    else None
                ),
                "department_id": (
                    project.department_id
                ),
                "budget": _number(budget),
                "revenue": _number(revenue),
                "expenses": _number(
                    expenses
                ),
                "remaining_budget": _number(
                    remaining_budget
                ),
                "utilization": round(
                    float(utilization),
                    2,
                ),
                "contribution": _number(
                    contribution
                ),
                "alert": alert,
            }
        )

    return result


def _get_department_performance(
    start_date=None,
    end_date=None,
    department_id=None,
    project_id=None,
):
    query = (
        Department.query
        .filter(
            Department.is_active.is_(True)
        )
        .order_by(
            Department.name.asc()
        )
    )

    if department_id:
        query = query.filter(
            Department.id
            == department_id
        )

    departments = query.all()

    result = []

    for department in departments:
        filters = _get_transaction_filters(
            start_date,
            end_date,
            department.id,
            project_id,
        )

        revenue = (
            db.session.query(
                func.coalesce(
                    func.sum(
                        Transaction.amount
                    ),
                    0,
                )
            )
            .filter(
                and_(
                    *filters,
                    Transaction.transaction_type
                    == "REVENUE",
                )
            )
            .scalar()
        )

        expenses = (
            db.session.query(
                func.coalesce(
                    func.sum(
                        Transaction.amount
                    ),
                    0,
                )
            )
            .filter(
                and_(
                    *filters,
                    Transaction.transaction_type
                    == "EXPENSE",
                )
            )
            .scalar()
        )

        revenue = _decimal(revenue)
        expenses = _decimal(expenses)

        result.append(
            {
                "department_id": department.id,
                "department": department.name,
                "code": department.code,
                "revenue": _number(
                    revenue
                ),
                "expenses": _number(
                    expenses
                ),
                "net_profit": _number(
                    revenue - expenses
                ),
            }
        )

    return result


def _get_budget_alerts(
    projects,
):
    return [
        project
        for project in projects
        if project["alert"]
        in (
            "WARNING",
            "CRITICAL",
        )
    ]


def _get_recent_transactions(
    limit=10,
    start_date=None,
    end_date=None,
    department_id=None,
    project_id=None,
):
    filters = _get_transaction_filters(
        start_date,
        end_date,
        department_id,
        project_id,
    )

    transactions = (
        Transaction.query
        .filter(
            and_(*filters)
        )
        .order_by(
            Transaction.transaction_date.desc(),
            Transaction.id.desc(),
        )
        .limit(limit)
        .all()
    )

    result = []

    for transaction in transactions:
        result.append(
            {
                "id": transaction.id,
                "transaction_number": (
                    transaction.transaction_number
                ),
                "transaction_type": (
                    transaction.transaction_type
                ),
                "transaction_date": (
                    transaction.transaction_date.isoformat()
                    if transaction.transaction_date
                    else None
                ),
                "description": (
                    transaction.description
                ),
                "amount": _number(
                    transaction.amount
                ),
                "tax_amount": _number(
                    transaction.tax_amount
                ),
                "net_amount": _number(
                    transaction.net_amount
                ),
                "currency": (
                    transaction.currency
                ),
                "category": (
                    transaction.category.name
                    if transaction.category
                    else None
                ),
                "project": (
                    transaction.project.name
                    if transaction.project
                    else None
                ),
                "department": (
                    transaction.department.name
                    if transaction.department
                    else None
                ),
                "payment_status": (
                    transaction.payment_status
                ),
                "approval_status": (
                    transaction.approval_status
                ),
            }
        )

    return result


def _calculate_cash_runway(
    cash_balance,
    expenses,
    start_date=None,
    end_date=None,
):
    cash_balance = _decimal(
        cash_balance
    )

    expenses = _decimal(expenses)

    if (
        start_date
        and end_date
        and start_date <= end_date
    ):
        days = (
            end_date - start_date
        ).days + 1

        months = Decimal(
            str(max(days / 30.0, 1))
        )

        monthly_burn = (
            expenses / months
        )

    else:
        monthly_burn = expenses

    if monthly_burn <= 0:
        return {
            "months": None,
            "status": "NOT_AVAILABLE",
        }

    runway = (
        cash_balance
        / monthly_burn
    )

    if runway < 3:
        status = "CRITICAL"
    elif runway < 6:
        status = "WARNING"
    else:
        status = "HEALTHY"

    return {
        "months": round(
            float(runway),
            2,
        ),
        "status": status,
    }


def get_dashboard_overview(
    start_date=None,
    end_date=None,
    department_id=None,
    project_id=None,
):
    start_date = _parse_date(
        start_date,
        "start_date",
    )

    end_date = _parse_date(
        end_date,
        "end_date",
    )

    _validate_dates(
        start_date,
        end_date,
    )

    if department_id:
        try:
            department_id = int(
                department_id
            )
        except (TypeError, ValueError):
            raise ValueError(
                "department_id must be a valid integer."
            )

        department = db.session.get(
            Department,
            department_id,
        )

        if not department:
            raise ValueError(
                "Department not found."
            )

    if project_id:
        try:
            project_id = int(
                project_id
            )
        except (TypeError, ValueError):
            raise ValueError(
                "project_id must be a valid integer."
            )

        project = db.session.get(
            Project,
            project_id,
        )

        if not project:
            raise ValueError(
                "Project not found."
            )

    summary = _get_summary(
        start_date,
        end_date,
        department_id,
        project_id,
    )

    projects = _get_project_financials(
        start_date,
        end_date,
        department_id,
        project_id,
    )

    departments = _get_department_performance(
        start_date,
        end_date,
        department_id,
        project_id,
    )

    recent_transactions = (
        _get_recent_transactions(
            limit=10,
            start_date=start_date,
            end_date=end_date,
            department_id=department_id,
            project_id=project_id,
        )
    )

    budget_alerts = _get_budget_alerts(
        projects
    )

    runway = _calculate_cash_runway(
        summary["cash_balance"],
        summary["expenses"],
        start_date,
        end_date,
    )

    return {
        "filters": {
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
            "department_id": (
                department_id
            ),
            "project_id": project_id,
        },
        "summary": {
            **summary,
            "cash_runway": runway,
        },
        "projects": projects,
        "departments": departments,
        "budget_alerts": budget_alerts,
        "recent_transactions": (
            recent_transactions
        ),
        "meta": {
            "currency": "PKR",
            "approved_transactions_only": True,
            "generated_at": (
                datetime.utcnow().isoformat()
            ),
        },
    }