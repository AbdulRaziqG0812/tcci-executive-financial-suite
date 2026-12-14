from ..extensions import db
from ..models import AuditLog, Category


ALLOWED_CATEGORY_TYPES = {
    "REVENUE",
    "EXPENSE",
    "TAX",
    "OTHER",
}


def create_category(
    *,
    name,
    code,
    category_type,
    description=None,
    created_by=None,
    ip_address=None,
    user_agent=None,
):
    name = name.strip() if isinstance(name, str) else ""
    code = code.strip().upper() if isinstance(code, str) else ""

    if not name:
        raise ValueError("Category name is required.")

    if not code:
        raise ValueError("Category code is required.")

    if category_type not in ALLOWED_CATEGORY_TYPES:
        raise ValueError(
            "Invalid category type."
        )

    existing_name = Category.query.filter(
        db.func.lower(Category.name) == name.lower()
    ).first()

    if existing_name:
        raise ValueError(
            "A category with this name already exists."
        )

    existing_code = Category.query.filter(
        db.func.upper(Category.code) == code.upper()
    ).first()

    if existing_code:
        raise ValueError(
            "A category with this code already exists."
        )

    category = Category(
        name=name,
        code=code,
        category_type=category_type,
        description=description.strip()
        if isinstance(description, str)
        else None,
        is_active=True,
    )

    db.session.add(category)
    db.session.flush()

    db.session.add(
        AuditLog(
            user_id=created_by,
            action="CATEGORY_CREATED",
            resource_type="CATEGORY",
            resource_id=str(category.id),
            description=(
                f"Category {category.code} was created."
            ),
            new_values=category.to_dict(),
            ip_address=ip_address,
            user_agent=user_agent,
        )
    )

    db.session.commit()

    return category


def get_categories():
    return (
        Category.query
        .order_by(Category.name.asc())
        .all()
    )


def get_category_by_id(category_id):
    return db.session.get(
        Category,
        category_id,
    )


def update_category(
    *,
    category,
    name=None,
    code=None,
    category_type=None,
    description=None,
    is_active=None,
    updated_by=None,
    ip_address=None,
    user_agent=None,
):
    old_values = category.to_dict()

    if name is not None:
        if not isinstance(name, str):
            raise ValueError(
                "Category name must be text."
            )

        name = name.strip()

        if not name:
            raise ValueError(
                "Category name cannot be empty."
            )

        existing = Category.query.filter(
            db.func.lower(Category.name) == name.lower(),
            Category.id != category.id,
        ).first()

        if existing:
            raise ValueError(
                "A category with this name already exists."
            )

        category.name = name

    if code is not None:
        if not isinstance(code, str):
            raise ValueError(
                "Category code must be text."
            )

        code = code.strip().upper()

        if not code:
            raise ValueError(
                "Category code cannot be empty."
            )

        existing = Category.query.filter(
            db.func.upper(Category.code) == code.upper(),
            Category.id != category.id,
        ).first()

        if existing:
            raise ValueError(
                "A category with this code already exists."
            )

        category.code = code

    if category_type is not None:
        if category_type not in ALLOWED_CATEGORY_TYPES:
            raise ValueError(
                "Invalid category type."
            )

        category.category_type = category_type

    if description is not None:
        category.description = (
            description.strip()
            if isinstance(description, str)
            else None
        )

    if is_active is not None:
        category.is_active = bool(is_active)

    new_values = category.to_dict()

    db.session.add(
        AuditLog(
            user_id=updated_by,
            action="CATEGORY_UPDATED",
            resource_type="CATEGORY",
            resource_id=str(category.id),
            description=(
                f"Category {category.code} was updated."
            ),
            old_values=old_values,
            new_values=new_values,
            ip_address=ip_address,
            user_agent=user_agent,
        )
    )

    db.session.commit()

    return category


def set_category_active_status(
    *,
    category,
    is_active,
    performed_by,
    ip_address=None,
    user_agent=None,
):
    old_status = category.is_active

    category.is_active = is_active

    action = (
        "CATEGORY_ACTIVATED"
        if is_active
        else "CATEGORY_DEACTIVATED"
    )

    db.session.add(
        AuditLog(
            user_id=performed_by.id,
            action=action,
            resource_type="CATEGORY",
            resource_id=str(category.id),
            description=(
                f"Category {category.code} was "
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

    return category