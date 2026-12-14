from datetime import datetime, timezone

from ..extensions import db
from ..models import AuditLog, User
from ..utils.security import create_access_token


def authenticate_user(email, password):
    user = (
        User.query
        .filter(
            db.func.lower(User.email)
            == email.strip().lower()
        )
        .first()
    )

    if not user:
        return None, "Invalid email or password."

    if not user.is_active:
        return None, "Your account is inactive."

    if not user.check_password(password):
        return None, "Invalid email or password."

    user.last_login_at = datetime.now(
        timezone.utc
    )

    audit_log = AuditLog(
        user_id=user.id,
        action="LOGIN",
        resource_type="USER",
        resource_id=str(user.id),
        description="User logged in successfully.",
    )

    db.session.add(audit_log)
    db.session.commit()

    token = create_access_token(user)

    return {
        "user": user.to_dict(),
        "access_token": token,
        "token_type": "Bearer",
    }, None