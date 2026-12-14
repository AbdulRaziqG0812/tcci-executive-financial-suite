
from datetime import datetime, timezone

from ..extensions import db


class Project(db.Model):
    __tablename__ = "projects"

    id = db.Column(
        db.Integer,
        primary_key=True,
    )

    name = db.Column(
        db.String(150),
        nullable=False,
        unique=True,
    )

    code = db.Column(
        db.String(50),
        nullable=False,
        unique=True,
    )

    description = db.Column(
        db.Text,
        nullable=True,
    )

    department_id = db.Column(
        db.Integer,
        db.ForeignKey(
            "departments.id",
            ondelete="SET NULL",
        ),
        nullable=True,
        index=True,
    )

    manager = db.Column(
        db.String(150),
        nullable=True,
    )

    allocated_budget = db.Column(
        db.Numeric(15, 2),
        nullable=False,
        default=0,
    )

    actual_spend = db.Column(
        db.Numeric(15, 2),
        nullable=False,
        default=0,
    )

    start_date = db.Column(
        db.Date,
        nullable=True,
    )

    end_date = db.Column(
        db.Date,
        nullable=True,
    )

    status = db.Column(
        db.Enum(
            "PLANNED",
            "ACTIVE",
            "ON_HOLD",
            "COMPLETED",
            "CANCELLED",
            name="project_status",
        ),
        nullable=False,
        default="PLANNED",
    )

    is_active = db.Column(
        db.Boolean,
        nullable=False,
        default=True,
    )

    created_at = db.Column(
        db.DateTime,
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )

    updated_at = db.Column(
        db.DateTime,
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    department = db.relationship(
        "Department",
        backref=db.backref(
            "projects",
            lazy=True,
        ),
    )

    def __repr__(self):
        return f"<Project {self.code}>"

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "code": self.code,
            "description": self.description,
            "department_id": self.department_id,
            "department": (
                self.department.name
                if self.department
                else None
            ),
            "manager": self.manager,
            "allocated_budget": (
                float(self.allocated_budget)
                if self.allocated_budget is not None
                else 0.0
            ),
            "actual_spend": (
                float(self.actual_spend)
                if self.actual_spend is not None
                else 0.0
            ),
            "start_date": (
                self.start_date.isoformat()
                if self.start_date
                else None
            ),
            "end_date": (
                self.end_date.isoformat()
                if self.end_date
                else None
            ),
            "status": self.status,
            "is_active": self.is_active,
            "created_at": (
                self.created_at.isoformat()
                if self.created_at
                else None
            ),
            "updated_at": (
                self.updated_at.isoformat()
                if self.updated_at
                else None
            ),
        }
