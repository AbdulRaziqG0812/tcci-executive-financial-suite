from ..extensions import db
from ..models import Department, AuditLog


def create_department(
    *,
    name,
    code,
    description=None,
    created_by=None,
    ip_address=None,
    user_agent=None,
):
    name = name.strip() if isinstance(name, str) else ""
    code = code.strip().upper() if isinstance(code, str) else ""

    if not name:
        raise ValueError("Department name is required.")

    if not code:
        raise ValueError("Department code is required.")

    existing_name = Department.query.filter(
        db.func.lower(Department.name) == name.lower()
    ).first()

    if existing_name:
        raise ValueError(
            "A department with this name already exists."
        )

    existing_code = Department.query.filter(
        db.func.upper(Department.code) == code.upper()
    ).first()

    if existing_code:
        raise ValueError(
            "A department with this code already exists."
        )

    department = Department(
        name=name,
        code=code,
        description=(
            description.strip()
            if isinstance(description, str)
            else None
        ),
        is_active=True,
    )

    db.session.add(department)
    db.session.flush()

    db.session.add(
        AuditLog(
            user_id=created_by,
            action="DEPARTMENT_CREATED",
            resource_type="DEPARTMENT",
            resource_id=str(department.id),
            description=(
                f"Department {department.code} was created."
            ),
            new_values=department.to_dict(),
            ip_address=ip_address,
            user_agent=user_agent,
        )
    )

    db.session.commit()

    return department


def get_departments():
    """
    Return only active departments for the main
    departments portfolio/list.

    Deactivated departments remain in the database
    so their historical and audit information is preserved.
    """
    return (
        Department.query
        .filter(
            Department.is_active.is_(True)
        )
        .order_by(
            Department.name.asc()
        )
        .all()
    )


def get_department_by_id(department_id):
    """
    Get a department by ID.

    This intentionally does not filter is_active so that
    inactive departments can still be accessed when needed
    for historical/audit purposes.
    """
    return db.session.get(
        Department,
        department_id,
    )


def update_department(
    *,
    department,
    name=None,
    code=None,
    description=None,
    is_active=None,
    updated_by=None,
    ip_address=None,
    user_agent=None,
):
    old_values = department.to_dict()

    if name is not None:
        if not isinstance(name, str):
            raise ValueError(
                "Department name must be text."
            )

        name = name.strip()

        if not name:
            raise ValueError(
                "Department name cannot be empty."
            )

        existing = Department.query.filter(
            db.func.lower(Department.name) == name.lower(),
            Department.id != department.id,
        ).first()

        if existing:
            raise ValueError(
                "A department with this name already exists."
            )

        department.name = name

    if code is not None:
        if not isinstance(code, str):
            raise ValueError(
                "Department code must be text."
            )

        code = code.strip().upper()

        if not code:
            raise ValueError(
                "Department code cannot be empty."
            )

        existing = Department.query.filter(
            db.func.upper(Department.code) == code.upper(),
            Department.id != department.id,
        ).first()

        if existing:
            raise ValueError(
                "A department with this code already exists."
            )

        department.code = code

    if description is not None:
        department.description = (
            description.strip()
            if isinstance(description, str)
            else None
        )

    if is_active is not None:
        department.is_active = bool(
            is_active
        )

    new_values = department.to_dict()

    db.session.add(
        AuditLog(
            user_id=updated_by,
            action="DEPARTMENT_UPDATED",
            resource_type="DEPARTMENT",
            resource_id=str(department.id),
            description=(
                f"Department {department.code} was updated."
            ),
            old_values=old_values,
            new_values=new_values,
            ip_address=ip_address,
            user_agent=user_agent,
        )
    )

    db.session.commit()

    return department


def set_department_active_status(
    *,
    department,
    is_active,
    performed_by,
    ip_address=None,
    user_agent=None,
):
    old_status = department.is_active

    department.is_active = bool(
        is_active
    )

    action = (
        "DEPARTMENT_ACTIVATED"
        if is_active
        else "DEPARTMENT_DEACTIVATED"
    )

    db.session.add(
        AuditLog(
            user_id=performed_by.id,
            action=action,
            resource_type="DEPARTMENT",
            resource_id=str(department.id),
            description=(
                f"Department {department.code} was "
                f"{'activated' if is_active else 'deactivated'}."
            ),
            old_values={
                "is_active": old_status,
            },
            new_values={
                "is_active": bool(is_active),
            },
            ip_address=ip_address,
            user_agent=user_agent,
        )
    )

    db.session.commit()

    return department