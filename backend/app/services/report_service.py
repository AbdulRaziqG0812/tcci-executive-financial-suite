from datetime import datetime, time
from decimal import Decimal

from sqlalchemy import and_, func

from ..extensions import db
from ..models import (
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


def _prepare_filters(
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

    if (
        start_date
        and end_date
        and start_date > end_date
    ):
        raise ValueError(
            "start_date cannot be later than end_date."
        )

    parsed_department_id = None

    if department_id:
        try:
            parsed_department_id = int(
                department_id
            )
        except (TypeError, ValueError):
            raise ValueError(
                "department_id must be a valid integer."
            )

        department = db.session.get(
            Department,
            parsed_department_id,
        )

        if not department:
            raise ValueError(
                "Department not found."
            )

    parsed_project_id = None

    if project_id:
        try:
            parsed_project_id = int(
                project_id
            )
        except (TypeError, ValueError):
            raise ValueError(
                "project_id must be a valid integer."
            )

        project = db.session.get(
            Project,
            parsed_project_id,
        )

        if not project:
            raise ValueError(
                "Project not found."
            )

    return (
        start_date,
        end_date,
        parsed_department_id,
        parsed_project_id,
    )


def _transaction_filters(
    start_date,
    end_date,
    department_id,
    project_id,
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


def get_financial_report(
    start_date=None,
    end_date=None,
    department_id=None,
    project_id=None,
):
    (
        start_date,
        end_date,
        department_id,
        project_id,
    ) = _prepare_filters(
        start_date,
        end_date,
        department_id,
        project_id,
    )

    filters = _transaction_filters(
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
    total_tax = (
        revenue_tax + expense_tax
    )

    if revenue > 0:
        profit_margin = (
            net_profit
            / revenue
            * Decimal("100")
        )
    else:
        profit_margin = Decimal("0.00")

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
            "department_id": department_id,
            "project_id": project_id,
        },
        "currency": "PKR",
        "approved_transactions_only": True,
        "revenue": _number(revenue),
        "expenses": _number(expenses),
        "net_profit": _number(
            net_profit
        ),
        "profit_margin": round(
            float(profit_margin),
            2,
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


def get_transaction_report(
    start_date=None,
    end_date=None,
    department_id=None,
    project_id=None,
):
    (
        start_date,
        end_date,
        department_id,
        project_id,
    ) = _prepare_filters(
        start_date,
        end_date,
        department_id,
        project_id,
    )

    filters = _transaction_filters(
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
        .all()
    )

    data = []

    for transaction in transactions:
        data.append(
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
                "category_id": (
                    transaction.category_id
                ),
                "project": (
                    transaction.project.name
                    if transaction.project
                    else None
                ),
                "project_id": (
                    transaction.project_id
                ),
                "department": (
                    transaction.department.name
                    if transaction.department
                    else None
                ),
                "department_id": (
                    transaction.department_id
                ),
                "payment_status": (
                    transaction.payment_status
                ),
                "approval_status": (
                    transaction.approval_status
                ),
                "reference_number": (
                    transaction.reference_number
                ),
            }
        )

    revenue = sum(
        (
            _decimal(item["amount"])
            for item in data
            if item["transaction_type"]
            == "REVENUE"
        ),
        Decimal("0.00"),
    )

    expenses = sum(
        (
            _decimal(item["amount"])
            for item in data
            if item["transaction_type"]
            == "EXPENSE"
        ),
        Decimal("0.00"),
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
            "department_id": department_id,
            "project_id": project_id,
        },
        "currency": "PKR",
        "approved_transactions_only": True,
        "total_transactions": len(data),
        "revenue_transactions": sum(
            1
            for item in data
            if item["transaction_type"]
            == "REVENUE"
        ),
        "expense_transactions": sum(
            1
            for item in data
            if item["transaction_type"]
            == "EXPENSE"
        ),
        "revenue": _number(revenue),
        "expenses": _number(expenses),
        "net_profit": _number(
            revenue - expenses
        ),
        "transactions": data,
    }


def get_project_report(
    start_date=None,
    end_date=None,
    department_id=None,
    project_id=None,
):
    (
        start_date,
        end_date,
        department_id,
        project_id,
    ) = _prepare_filters(
        start_date,
        end_date,
        department_id,
        project_id,
    )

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
        .order_by(Project.name.asc())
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
                "budget": _number(
                    budget
                ),
                "revenue": _number(
                    revenue
                ),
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
                    revenue - expenses
                ),
                "alert": alert,
            }
        )

    total_budget = sum(
        (
            _decimal(
                item["budget"]
            )
            for item in result
        ),
        Decimal("0.00"),
    )

    total_revenue = sum(
        (
            _decimal(
                item["revenue"]
            )
            for item in result
        ),
        Decimal("0.00"),
    )

    total_expenses = sum(
        (
            _decimal(
                item["expenses"]
            )
            for item in result
        ),
        Decimal("0.00"),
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
            "department_id": department_id,
            "project_id": project_id,
        },
        "currency": "PKR",
        "summary": {
            "total_projects": len(
                result
            ),
            "total_budget": _number(
                total_budget
            ),
            "total_revenue": _number(
                total_revenue
            ),
            "total_expenses": _number(
                total_expenses
            ),
            "total_contribution": _number(
                total_revenue
                - total_expenses
            ),
        },
        "projects": result,
    }


def get_department_report(
    start_date=None,
    end_date=None,
    department_id=None,
    project_id=None,
):
    (
        start_date,
        end_date,
        department_id,
        project_id,
    ) = _prepare_filters(
        start_date,
        end_date,
        department_id,
        project_id,
    )

    query = (
        Department.query
        .filter(
            Department.is_active.is_(True)
        )
    )

    if department_id:
        query = query.filter(
            Department.id
            == department_id
        )

    departments = (
        query
        .order_by(
            Department.name.asc()
        )
        .all()
    )

    result = []

    for department in departments:
        filters = _transaction_filters(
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
                "department_id": (
                    department.id
                ),
                "department": (
                    department.name
                ),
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

    total_revenue = sum(
        (
            _decimal(
                item["revenue"]
            )
            for item in result
        ),
        Decimal("0.00"),
    )

    total_expenses = sum(
        (
            _decimal(
                item["expenses"]
            )
            for item in result
        ),
        Decimal("0.00"),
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
            "department_id": department_id,
            "project_id": project_id,
        },
        "currency": "PKR",
        "summary": {
            "total_departments": len(
                result
            ),
            "total_revenue": _number(
                total_revenue
            ),
            "total_expenses": _number(
                total_expenses
            ),
            "total_net_profit": _number(
                total_revenue
                - total_expenses
            ),
        },
        "departments": result,
    }