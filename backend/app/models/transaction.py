from datetime import datetime, timezone

from ..extensions import db


class Transaction(db.Model):
    __tablename__ = "transactions"

    id = db.Column(
        db.Integer,
        primary_key=True,
    )

    transaction_number = db.Column(
        db.String(50),
        nullable=False,
        unique=True,
        index=True,
    )

    transaction_type = db.Column(
        db.Enum(
            "REVENUE",
            "EXPENSE",
            name="transaction_type",
        ),
        nullable=False,
        index=True,
    )

    transaction_date = db.Column(
        db.Date,
        nullable=False,
        index=True,
    )

    description = db.Column(
        db.String(255),
        nullable=False,
    )

    amount = db.Column(
        db.Numeric(15, 2),
        nullable=False,
    )

    tax_amount = db.Column(
        db.Numeric(15, 2),
        nullable=False,
        default=0,
    )

    net_amount = db.Column(
        db.Numeric(15, 2),
        nullable=False,
    )

    currency = db.Column(
        db.String(10),
        nullable=False,
        default="PKR",
    )

    category_id = db.Column(
        db.Integer,
        db.ForeignKey(
            "categories.id",
            ondelete="RESTRICT",
        ),
        nullable=False,
        index=True,
    )

    project_id = db.Column(
        db.Integer,
        db.ForeignKey(
            "projects.id",
            ondelete="SET NULL",
        ),
        nullable=True,
        index=True,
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

    payment_status = db.Column(
        db.Enum(
            "PENDING",
            "PAID",
            "PARTIALLY_PAID",
            "OVERDUE",
            "CANCELLED",
            name="payment_status",
        ),
        nullable=False,
        default="PENDING",
        index=True,
    )

    payment_date = db.Column(
        db.Date,
        nullable=True,
        index=True,
    )

    approval_status = db.Column(
        db.Enum(
            "PENDING",
            "APPROVED",
            "REJECTED",
            "VOID",
            name="transaction_approval_status",
        ),
        nullable=False,
        default="PENDING",
        index=True,
    )

    reference_number = db.Column(
        db.String(100),
        nullable=True,
    )

    notes = db.Column(
        db.Text,
        nullable=True,
    )

    created_by = db.Column(
        db.Integer,
        db.ForeignKey(
            "users.id",
            ondelete="SET NULL",
        ),
        nullable=True,
        index=True,
    )

    updated_by = db.Column(
        db.Integer,
        db.ForeignKey(
            "users.id",
            ondelete="SET NULL",
        ),
        nullable=True,
        index=True,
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

    category = db.relationship(
        "Category",
        backref=db.backref(
            "transactions",
            lazy=True,
        ),
    )

    project = db.relationship(
        "Project",
        backref=db.backref(
            "transactions",
            lazy=True,
        ),
    )

    department = db.relationship(
        "Department",
        backref=db.backref(
            "transactions",
            lazy=True,
        ),
    )

    creator = db.relationship(
        "User",
        foreign_keys=[created_by],
        backref=db.backref(
            "created_transactions",
            lazy=True,
        ),
    )

    updater = db.relationship(
        "User",
        foreign_keys=[updated_by],
        backref=db.backref(
            "updated_transactions",
            lazy=True,
        ),
    )

    def __repr__(self):
        return f"<Transaction {self.transaction_number}>"

    def to_dict(self):
        return {
            "id": self.id,
            "transaction_number": self.transaction_number,
            "transaction_type": self.transaction_type,
            "transaction_date": (
                self.transaction_date.isoformat()
                if self.transaction_date
                else None
            ),
            "description": self.description,
            "amount": (
                float(self.amount)
                if self.amount is not None
                else 0.0
            ),
            "tax_amount": (
                float(self.tax_amount)
                if self.tax_amount is not None
                else 0.0
            ),
            "net_amount": (
                float(self.net_amount)
                if self.net_amount is not None
                else 0.0
            ),
            "currency": self.currency,
            "category_id": self.category_id,
            "category": (
                self.category.name
                if self.category
                else None
            ),
            "project_id": self.project_id,
            "project": (
                self.project.name
                if self.project
                else None
            ),
            "department_id": self.department_id,
            "department": (
                self.department.name
                if self.department
                else None
            ),
            "payment_status": self.payment_status,
            "payment_date": (
                self.payment_date.isoformat()
                if self.payment_date
                else None
            ),
            "approval_status": self.approval_status,
            "reference_number": self.reference_number,
            "notes": self.notes,
            "created_by": self.created_by,
            "updated_by": self.updated_by,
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