import re
from decimal import Decimal, InvalidOperation


EMAIL_PATTERN = re.compile(
    r"^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$"
)


def validate_email(email):
    if not isinstance(email, str):
        return False

    email = email.strip()

    if len(email) > 150:
        return False

    return bool(
        EMAIL_PATTERN.fullmatch(email)
    )


def validate_password(password):
    if not isinstance(password, str):
        return False, "Password must be text."

    if len(password) < 8:
        return (
            False,
            "Password must contain at least 8 characters.",
        )

    if len(password) > 128:
        return (
            False,
            "Password cannot exceed 128 characters.",
        )

    if not re.search(r"[A-Z]", password):
        return (
            False,
            "Password must contain at least one uppercase letter.",
        )

    if not re.search(r"[a-z]", password):
        return (
            False,
            "Password must contain at least one lowercase letter.",
        )

    if not re.search(r"\d", password):
        return (
            False,
            "Password must contain at least one number.",
        )

    return True, None


def validate_positive_amount(
    value,
    field_name="amount",
):
    try:
        amount = Decimal(str(value))
    except (
        InvalidOperation,
        ValueError,
        TypeError,
    ):
        return (
            False,
            f"{field_name} must be a valid number.",
        )

    if amount <= 0:
        return (
            False,
            f"{field_name} must be greater than zero.",
        )

    return True, None


def validate_non_negative_amount(
    value,
    field_name="amount",
):
    try:
        amount = Decimal(str(value))
    except (
        InvalidOperation,
        ValueError,
        TypeError,
    ):
        return (
            False,
            f"{field_name} must be a valid number.",
        )

    if amount < 0:
        return (
            False,
            f"{field_name} cannot be negative.",
        )

    return True, None


def validate_string(
    value,
    field_name,
    max_length,
    required=True,
):
    if value is None:
        if required:
            return (
                False,
                f"{field_name} is required.",
            )

        return True, None

    if not isinstance(value, str):
        return (
            False,
            f"{field_name} must be text.",
        )

    value = value.strip()

    if required and not value:
        return (
            False,
            f"{field_name} is required.",
        )

    if len(value) > max_length:
        return (
            False,
            f"{field_name} cannot exceed {max_length} characters.",
        )

    return True, None