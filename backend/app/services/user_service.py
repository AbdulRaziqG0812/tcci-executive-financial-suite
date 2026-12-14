from ..extensions import db
from ..models import AuditLog, Department, User


ALLOWED_ROLES = {
    "CEO",
    "CFO",
    "ADMIN",
    "VIEWER",
}


def _validate_department(department_id):
    if department_id is None:
        return None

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


def create_user(
    *,
    full_name,
    email,
    password,
    role,
    department_id=None,
    created_by=None,
    ip_address=None,
    user_agent=None,
):
    full_name = (
        full_name.strip()
        if isinstance(full_name, str)
        else ""
    )

    email = (
        email.strip().lower()
        if isinstance(email, str)
        else ""
    )

    password = (
        password
        if isinstance(password, str)
        else ""
    )

    if not full_name:
        raise ValueError(
            "Full name is required."
        )

    if not email or "@" not in email:
        raise ValueError(
            "A valid email address is required."
        )

    if len(password) < 8:
        raise ValueError(
            "Password must contain at least 8 characters."
        )

    if role not in ALLOWED_ROLES:
        raise ValueError(
            "Invalid user role."
        )

    department_id = _validate_department(
        department_id
    )

    existing_user = (
        User.query
        .filter_by(email=email)
        .first()
    )

    if existing_user:
        raise ValueError(
            "A user with this email already exists."
        )

    user = User(
        full_name=full_name,
        email=email,
        role=role,
        department_id=department_id,
        is_active=True,
    )

    user.set_password(password)

    db.session.add(user)
    db.session.flush()

    audit_log = AuditLog(
        user_id=created_by,
        action="USER_CREATED",
        resource_type="USER",
        resource_id=str(user.id),
        description=(
            f"User {user.email} was created."
        ),
        new_values={
            "full_name": user.full_name,
            "email": user.email,
            "role": user.role,
            "department_id": user.department_id,
            "is_active": user.is_active,
        },
        ip_address=ip_address,
        user_agent=user_agent,
    )

    db.session.add(audit_log)
    db.session.commit()

    return user


def get_users():
    return (
        User.query
        .order_by(User.id.desc())
        .all()
    )


def get_user_by_id(user_id):
    return db.session.get(
        User,
        user_id,
    )


def update_user(
    *,
    user,
    full_name=None,
    email=None,
    role=None,
    department_id=None,
    is_active=None,
    updated_by=None,
    ip_address=None,
    user_agent=None,
):
    old_values = {
        "full_name": user.full_name,
        "email": user.email,
        "role": user.role,
        "department_id": user.department_id,
        "is_active": user.is_active,
    }

    if full_name is not None:
        if not isinstance(
            full_name,
            str,
        ):
            raise ValueError(
                "Full name must be text."
            )

        full_name = full_name.strip()

        if not full_name:
            raise ValueError(
                "Full name cannot be empty."
            )

        user.full_name = full_name

    if email is not None:
        if not isinstance(
            email,
            str,
        ):
            raise ValueError(
                "Email must be text."
            )

        email = email.strip().lower()

        if not email or "@" not in email:
            raise ValueError(
                "A valid email address is required."
            )

        existing_user = (
            User.query
            .filter(
                User.email == email,
                User.id != user.id,
            )
            .first()
        )

        if existing_user:
            raise ValueError(
                "Another user already uses this email."
            )

        user.email = email

    if role is not None:
        if role not in ALLOWED_ROLES:
            raise ValueError(
                "Invalid user role."
            )

        user.role = role

    if department_id is not None:
        user.department_id = (
            _validate_department(
                department_id
            )
        )

    if is_active is not None:
        user.is_active = bool(
            is_active
        )

    new_values = {
        "full_name": user.full_name,
        "email": user.email,
        "role": user.role,
        "department_id": user.department_id,
        "is_active": user.is_active,
    }

    audit_log = AuditLog(
        user_id=updated_by,
        action="USER_UPDATED",
        resource_type="USER",
        resource_id=str(user.id),
        description=(
            f"User {user.email} was updated."
        ),
        old_values=old_values,
        new_values=new_values,
        ip_address=ip_address,
        user_agent=user_agent,
    )

    db.session.add(audit_log)
    db.session.commit()

    return user


def set_user_active_status(
    *,
    user,
    is_active,
    performed_by,
    ip_address=None,
    user_agent=None,
):
    if user.id == performed_by.id:
        raise ValueError(
            "You cannot deactivate your own account."
        )

    old_status = user.is_active

    user.is_active = is_active

    action = (
        "USER_ACTIVATED"
        if is_active
        else "USER_DEACTIVATED"
    )

    description = (
        f"User {user.email} was "
        f"{'activated' if is_active else 'deactivated'}."
    )

    audit_log = AuditLog(
        user_id=performed_by.id,
        action=action,
        resource_type="USER",
        resource_id=str(user.id),
        description=description,
        old_values={
            "is_active": old_status,
        },
        new_values={
            "is_active": is_active,
        },
        ip_address=ip_address,
        user_agent=user_agent,
    )

    db.session.add(audit_log)
    db.session.commit()

    return user


def reset_user_password(
    *,
    user,
    new_password,
    performed_by,
    ip_address=None,
    user_agent=None,
):
    if not isinstance(
        new_password,
        str,
    ):
        raise ValueError(
            "Password must be text."
        )

    if len(new_password) < 8:
        raise ValueError(
            "Password must contain at least 8 characters."
        )

    user.set_password(
        new_password
    )

    audit_log = AuditLog(
        user_id=performed_by.id,
        action="PASSWORD_RESET",
        resource_type="USER",
        resource_id=str(user.id),
        description=(
            f"Password reset for user "
            f"{user.email}."
        ),
        ip_address=ip_address,
        user_agent=user_agent,
    )

    db.session.add(audit_log)
    db.session.commit()

    return user