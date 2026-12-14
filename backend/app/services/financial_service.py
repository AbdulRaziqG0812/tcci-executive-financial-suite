from datetime import date
from decimal import Decimal

from sqlalchemy import func

from ..extensions import db
from ..models import CashAccount, Project, Transaction


ZERO = Decimal("0.00")


def _decimal(value):
    if value is None:
        return ZERO

    return Decimal(str(value))


def _percentage(value):
    return float(
        value.quantize(
            Decimal("0.01")
        )
    )


def calculate_financial_summary(
    *,
    start_date=None,
    end_date=None,
    department_id=None,
    project_id=None,
):
    query = Transaction.query.filter(
        Transaction.approval_status == "APPROVED"
    )

    if start_date is not None:
        query = query.filter(
            Transaction.transaction_date
            >= start_date
        )

    if end_date is not None:
        query = query.filter(
            Transaction.transaction_date
            <= end_date
        )

    if department_id is not None:
        query = query.filter(
            Transaction.department_id
            == department_id
        )

    if project_id is not None:
        query = query.filter(
            Transaction.project_id
            == project_id
        )

    revenue_amount = (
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
    )

    expense_amount = (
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
    )

    revenue_tax = (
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
    )

    expense_tax = (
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
    )

    revenue = _decimal(
        revenue_amount
    )

    expenses = _decimal(
        expense_amount
    )

    revenue_tax = _decimal(
        revenue_tax
    )

    expense_tax = _decimal(
        expense_tax
    )

    net_profit = revenue - expenses

    if revenue > ZERO:
        profit_margin = (
            net_profit / revenue
        ) * Decimal("100")
    else:
        profit_margin = ZERO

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
        "filters": {
            "department_id": department_id,
            "project_id": project_id,
        },
        "revenue": float(revenue),
        "expenses": float(expenses),
        "net_profit": float(net_profit),
        "profit_margin": _percentage(
            profit_margin
        ),
        "revenue_tax": float(
            revenue_tax
        ),
        "expense_tax": float(
            expense_tax
        ),
        "cash_balance": float(
            cash_balance
        ),
    }


def calculate_project_financials(
    project,
    start_date=None,
    end_date=None,
):
    query = Transaction.query.filter(
        Transaction.project_id == project.id,
        Transaction.approval_status == "APPROVED",
    )

    if start_date is not None:
        query = query.filter(
            Transaction.transaction_date
            >= start_date
        )

    if end_date is not None:
        query = query.filter(
            Transaction.transaction_date
            <= end_date
        )

    revenue = _decimal(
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
    )

    expenses = _decimal(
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
    )

    budget = _decimal(
        project.allocated_budget
    )

    remaining_budget = (
        budget - expenses
    )

    if budget > ZERO:
        utilization = (
            expenses / budget
        ) * Decimal("100")
    else:
        utilization = ZERO

    contribution = (
        revenue - expenses
    )

    if utilization >= Decimal("100"):
        alert_level = "CRITICAL"
    elif utilization >= Decimal("80"):
        alert_level = "WARNING"
    else:
        alert_level = "HEALTHY"

    return {
        "project_id": project.id,
        "project_name": project.name,
        "project_code": project.code,
        "currency": "PKR",
        "allocated_budget": float(
            budget
        ),
        "revenue": float(
            revenue
        ),
        "expenses": float(
            expenses
        ),
        "remaining_budget": float(
            remaining_budget
        ),
        "budget_utilization": _percentage(
            utilization
        ),
        "project_contribution": float(
            contribution
        ),
        "alert_level": alert_level,
    }


def get_all_project_financials(
    start_date=None,
    end_date=None,
):
    projects = (
        Project.query
        .order_by(Project.id.desc())
        .all()
    )

    return [
        calculate_project_financials(
            project,
            start_date,
            end_date,
        )
        for project in projects
    ]