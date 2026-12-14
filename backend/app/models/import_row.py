from datetime import datetime, timezone

from ..extensions import db


class ImportRow(db.Model):
    __tablename__ = "import_rows"

    id = db.Column(
        db.Integer,
        primary_key=True,
    )

    batch_id = db.Column(
        db.Integer,
        db.ForeignKey(
            "import_batches.id",
            ondelete="CASCADE",
        ),
        nullable=False,
        index=True,
    )

    row_number = db.Column(
        db.Integer,
        nullable=False,
    )

    raw_data = db.Column(
        db.JSON,
        nullable=True,
    )

    mapped_data = db.Column(
        db.JSON,
        nullable=True,
    )

    status = db.Column(
        db.Enum(
            "PENDING",
            "VALID",
            "INVALID",
            "DUPLICATE",
            "IMPORTED",
            "SKIPPED",
            name="import_row_status",
        ),
        nullable=False,
        default="PENDING",
        index=True,
    )

    error_message = db.Column(
        db.Text,
        nullable=True,
    )

    transaction_id = db.Column(
        db.Integer,
        db.ForeignKey(
            "transactions.id",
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

    batch = db.relationship(
        "ImportBatch",
        backref=db.backref(
            "rows",
            lazy=True,
            cascade="all, delete-orphan",
        ),
    )

    transaction = db.relationship(
        "Transaction",
        backref=db.backref(
            "import_rows",
            lazy=True,
        ),
    )

    def __repr__(self):
        return f"<ImportRow {self.batch_id}:{self.row_number}>"

    def to_dict(self):
        return {
            "id": self.id,
            "batch_id": self.batch_id,
            "row_number": self.row_number,
            "raw_data": self.raw_data,
            "mapped_data": self.mapped_data,
            "status": self.status,
            "error_message": self.error_message,
            "transaction_id": self.transaction_id,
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