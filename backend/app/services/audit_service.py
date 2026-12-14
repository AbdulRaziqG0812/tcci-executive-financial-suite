from datetime import datetime, time

from ..extensions import db
from ..models import AuditLog, User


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


def _serialize_user(user):
    if not user:
        return None

    return {
        "id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "role": user.role,
    }


def serialize_audit_log(log):
    return {
        "id": log.id,
        "user_id": log.user_id,
        "user": _serialize_user(log.user),
        "action": log.action,
        "resource_type": log.resource_type,
        "resource_id": log.resource_id,
        "description": log.description,
        "old_values": log.old_values,
        "new_values": log.new_values,
        "ip_address": log.ip_address,
        "user_agent": log.user_agent,
        "created_at": (
            log.created_at.isoformat()
            if log.created_at
            else None
        ),
    }


def get_audit_logs(
    action=None,
    resource_type=None,
    resource_id=None,
    user_id=None,
    start_date=None,
    end_date=None,
    page=1,
    per_page=50,
):
    page = max(int(page), 1)

    per_page = max(
        min(int(per_page), 100),
        1,
    )

    query = (
        AuditLog.query
        .outerjoin(
            User,
            AuditLog.user_id == User.id,
        )
        .order_by(
            AuditLog.id.desc()
        )
    )

    if action:
        query = query.filter(
            AuditLog.action == action.strip()
        )

    if resource_type:
        query = query.filter(
            AuditLog.resource_type
            == resource_type.strip()
        )

    if resource_id:
        query = query.filter(
            AuditLog.resource_id
            == str(resource_id).strip()
        )

    if user_id:
        try:
            parsed_user_id = int(user_id)
        except (TypeError, ValueError):
            raise ValueError(
                "user_id must be a valid integer."
            )

        query = query.filter(
            AuditLog.user_id
            == parsed_user_id
        )

    parsed_start_date = _parse_date(
        start_date,
        "start_date",
    )

    parsed_end_date = _parse_date(
        end_date,
        "end_date",
    )

    if (
        parsed_start_date
        and parsed_end_date
        and parsed_start_date
        > parsed_end_date
    ):
        raise ValueError(
            "start_date cannot be later than end_date."
        )

    if parsed_start_date:
        start_datetime = datetime.combine(
            parsed_start_date,
            time.min,
        )

        query = query.filter(
            AuditLog.created_at
            >= start_datetime
        )

    if parsed_end_date:
        end_datetime = datetime.combine(
            parsed_end_date,
            time.max,
        )

        query = query.filter(
            AuditLog.created_at
            <= end_datetime
        )

    pagination = query.paginate(
        page=page,
        per_page=per_page,
        error_out=False,
    )

    return {
        "items": [
            serialize_audit_log(log)
            for log in pagination.items
        ],
        "pagination": {
            "page": pagination.page,
            "per_page": pagination.per_page,
            "total": pagination.total,
            "pages": pagination.pages,
            "has_next": pagination.has_next,
            "has_prev": pagination.has_prev,
        },
    }


def get_audit_log_by_id(audit_log_id):
    return db.session.get(
        AuditLog,
        audit_log_id,
    )


def get_audit_log_statistics():
    total_logs = AuditLog.query.count()

    action_rows = (
        db.session.query(
            AuditLog.action,
            db.func.count(AuditLog.id),
        )
        .group_by(
            AuditLog.action
        )
        .order_by(
            db.func.count(
                AuditLog.id
            ).desc()
        )
        .all()
    )

    resource_rows = (
        db.session.query(
            AuditLog.resource_type,
            db.func.count(AuditLog.id),
        )
        .group_by(
            AuditLog.resource_type
        )
        .order_by(
            db.func.count(
                AuditLog.id
            ).desc()
        )
        .all()
    )

    return {
        "total_logs": total_logs,
        "actions": [
            {
                "action": action,
                "count": count,
            }
            for action, count in action_rows
        ],
        "resource_types": [
            {
                "resource_type": resource_type,
                "count": count,
            }
            for resource_type, count in resource_rows
        ],
    }