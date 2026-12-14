from datetime import datetime, timezone

from ..extensions import db


class AuditLog(db.Model):
    __tablename__ = "audit_logs"

    id = db.Column(
        db.Integer,
        primary_key=True,
    )

    user_id = db.Column(
        db.Integer,
        db.ForeignKey(
            "users.id",
            ondelete="SET NULL",
        ),
        nullable=True,
        index=True,
    )

    action = db.Column(
        db.String(100),
        nullable=False,
        index=True,
    )

    resource_type = db.Column(
        db.String(100),
        nullable=True,
        index=True,
    )

    resource_id = db.Column(
        db.String(100),
        nullable=True,
        index=True,
    )

    description = db.Column(
        db.String(500),
        nullable=True,
    )

    old_values = db.Column(
        db.JSON,
        nullable=True,
    )

    new_values = db.Column(
        db.JSON,
        nullable=True,
    )

    ip_address = db.Column(
        db.String(45),
        nullable=True,
    )

    user_agent = db.Column(
        db.String(500),
        nullable=True,
    )

    created_at = db.Column(
        db.DateTime,
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        index=True,
    )

    user = db.relationship(
        "User",
        backref=db.backref(
            "audit_logs",
            lazy=True,
        ),
    )

    def __repr__(self):
        return f"<AuditLog {self.action}>"

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "user": (
                self.user.full_name
                if self.user
                else None
            ),
            "action": self.action,
            "resource_type": self.resource_type,
            "resource_id": self.resource_id,
            "description": self.description,
            "old_values": self.old_values,
            "new_values": self.new_values,
            "ip_address": self.ip_address,
            "user_agent": self.user_agent,
            "created_at": (
                self.created_at.isoformat()
                if self.created_at
                else None
            ),
        }