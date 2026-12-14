
from datetime import date
from decimal import Decimal, InvalidOperation

from ..extensions import db
from ..models import AuditLog, Department, Project


ALLOWED_PROJECT_STATUSES = {
    "PLANNED",
    "ACTIVE",
    "ON_HOLD",
    "COMPLETED",
    "CANCELLED",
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


def _parse_budget(value):
    if value is None or value == "":
        return Decimal("0.00")

    try:
        budget = Decimal(str(value))
    except (InvalidOperation, ValueError):
        raise ValueError(
            "Allocated budget must be a valid number."
        )

    if budget < 0:
        raise ValueError(
            "Allocated budget cannot be negative."
        )

    return budget.quantize(
        Decimal("0.01")
    )


def _parse_actual_spend(value):
    if value is None or value == "":
        return Decimal("0.00")

    try:
        actual_spend = Decimal(str(value))
    except (InvalidOperation, ValueError):
        raise ValueError(
            "Actual spend must be a valid number."
        )

    if actual_spend < 0:
        raise ValueError(
            "Actual spend cannot be negative."
        )

    return actual_spend.quantize(
        Decimal("0.01")
    )


def _parse_manager(value):
    if value is None:
        return None

    if not isinstance(value, str):
        raise ValueError(
            "Project manager must be text."
        )

    manager = value.strip()

    if len(manager) > 150:
        raise ValueError(
            "Project manager cannot exceed 150 characters."
        )

    return manager or None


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


def _validate_dates(start_date, end_date):
    if (
        start_date is not None
        and end_date is not None
        and start_date > end_date
    ):
        raise ValueError(
            "Start date cannot be after end date."
        )


def _validate_status(status):
    if status not in ALLOWED_PROJECT_STATUSES:
        raise ValueError(
            "Invalid project status."
        )


def create_project(
    *,
    name,
    code,
    description=None,
    department_id=None,
    manager=None,
    allocated_budget=0,
    actual_spend=0,
    start_date=None,
    end_date=None,
    status="PLANNED",
    created_by=None,
    ip_address=None,
    user_agent=None,
):
    name = (
        name.strip()
        if isinstance(name, str)
        else ""
    )

    code = (
        code.strip().upper()
        if isinstance(code, str)
        else ""
    )

    if not name:
        raise ValueError(
            "Project name is required."
        )

    if not code:
        raise ValueError(
            "Project code is required."
        )

    _validate_status(status)

    department_id = _validate_department(
        department_id
    )

    manager = _parse_manager(manager)

    budget = _parse_budget(
        allocated_budget
    )

    actual_spend = _parse_actual_spend(
        actual_spend
    )

    start_date = _parse_date(
        start_date,
        "Start date",
    )

    end_date = _parse_date(
        end_date,
        "End date",
    )

    _validate_dates(
        start_date,
        end_date,
    )

    existing_name = Project.query.filter(
        db.func.lower(Project.name)
        == name.lower()
    ).first()

    if existing_name:
        raise ValueError(
            "A project with this name already exists."
        )

    existing_code = Project.query.filter(
        db.func.upper(Project.code)
        == code.upper()
    ).first()

    if existing_code:
        raise ValueError(
            "A project with this code already exists."
        )

    project = Project(
        name=name,
        code=code,
        description=(
            description.strip()
            if isinstance(description, str)
            else None
        ),
        department_id=department_id,
        manager=manager,
        allocated_budget=budget,
        actual_spend=actual_spend,
        start_date=start_date,
        end_date=end_date,
        status=status,
        is_active=True,
    )

    db.session.add(project)
    db.session.flush()

    db.session.add(
        AuditLog(
            user_id=created_by,
            action="PROJECT_CREATED",
            resource_type="PROJECT",
            resource_id=str(project.id),
            description=(
                f"Project {project.code} was created."
            ),
            new_values=project.to_dict(),
            ip_address=ip_address,
            user_agent=user_agent,
        )
    )

    db.session.commit()

    return project


def get_projects():
    return (
        Project.query
        .order_by(Project.id.desc())
        .all()
    )


def get_project_by_id(project_id):
    return db.session.get(
        Project,
        project_id,
    )


def update_project(
    *,
    project,
    name=None,
    code=None,
    description=None,
    department_id=None,
    manager=None,
    allocated_budget=None,
    actual_spend=None,
    start_date=None,
    end_date=None,
    status=None,
    is_active=None,
    updated_by=None,
    ip_address=None,
    user_agent=None,
):
    old_values = project.to_dict()

    if name is not None:
        if not isinstance(name, str):
            raise ValueError(
                "Project name must be text."
            )

        name = name.strip()

        if not name:
            raise ValueError(
                "Project name cannot be empty."
            )

        existing = Project.query.filter(
            db.func.lower(Project.name)
            == name.lower(),
            Project.id != project.id,
        ).first()

        if existing:
            raise ValueError(
                "A project with this name already exists."
            )

        project.name = name

    if code is not None:
        if not isinstance(code, str):
            raise ValueError(
                "Project code must be text."
            )

        code = code.strip().upper()

        if not code:
            raise ValueError(
                "Project code cannot be empty."
            )

        existing = Project.query.filter(
            db.func.upper(Project.code)
            == code.upper(),
            Project.id != project.id,
        ).first()

        if existing:
            raise ValueError(
                "A project with this code already exists."
            )

        project.code = code

    if description is not None:
        if not isinstance(description, str):
            raise ValueError(
                "Project description must be text."
            )

        project.description = description.strip()

    if department_id is not None:
        project.department_id = (
            _validate_department(
                department_id
            )
        )

    if manager is not None:
        project.manager = _parse_manager(
            manager
        )

    if allocated_budget is not None:
        project.allocated_budget = (
            _parse_budget(
                allocated_budget
            )
        )

    if actual_spend is not None:
        project.actual_spend = (
            _parse_actual_spend(
                actual_spend
            )
        )

    if start_date is not None:
        project.start_date = _parse_date(
            start_date,
            "Start date",
        )

    if end_date is not None:
        project.end_date = _parse_date(
            end_date,
            "End date",
        )

    _validate_dates(
        project.start_date,
        project.end_date,
    )

    if status is not None:
        _validate_status(status)
        project.status = status

    if is_active is not None:
        project.is_active = bool(
            is_active
        )

    new_values = project.to_dict()

    db.session.add(
        AuditLog(
            user_id=updated_by,
            action="PROJECT_UPDATED",
            resource_type="PROJECT",
            resource_id=str(project.id),
            description=(
                f"Project {project.code} was updated."
            ),
            old_values=old_values,
            new_values=new_values,
            ip_address=ip_address,
            user_agent=user_agent,
        )
    )

    db.session.commit()

    return project


def set_project_active_status(
    *,
    project,
    is_active,
    performed_by,
    ip_address=None,
    user_agent=None,
):
    old_status = project.is_active

    project.is_active = is_active

    action = (
        "PROJECT_ACTIVATED"
        if is_active
        else "PROJECT_DEACTIVATED"
    )

    db.session.add(
        AuditLog(
            user_id=performed_by.id,
            action=action,
            resource_type="PROJECT",
            resource_id=str(project.id),
            description=(
                f"Project {project.code} was "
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

    return project


def change_project_status(
    *,
    project,
    status,
    performed_by,
    ip_address=None,
    user_agent=None,
):
    _validate_status(status)

    old_status = project.status

    project.status = status

    db.session.add(
        AuditLog(
            user_id=performed_by.id,
            action="PROJECT_STATUS_CHANGED",
            resource_type="PROJECT",
            resource_id=str(project.id),
            description=(
                f"Project {project.code} status changed "
                f"from {old_status} to {status}."
            ),
            old_values={
                "status": old_status,
            },
            new_values={
                "status": status,
            },
            ip_address=ip_address,
            user_agent=user_agent,
        )
    )

    db.session.commit()

    return project

def delete_project(
    *,
    project,
    deleted_by,
    ip_address=None,
    user_agent=None,
):
    old_values = project.to_dict()

    audit_log = AuditLog(
        user_id=deleted_by.id,
        action="PROJECT_DELETED",
        resource_type="PROJECT",
        resource_id=str(project.id),
        description=(
            f"Project {project.code} was deleted."
        ),
        old_values=old_values,
        new_values=None,
        ip_address=ip_address,
        user_agent=user_agent,
    )

    db.session.add(audit_log)

    db.session.delete(project)

    db.session.commit()

    return True