from datetime import datetime, timezone

from ..extensions import db


class ImportBatch(db.Model):
    __tablename__ = "import_batches"

    id = db.Column(
        db.Integer,
        primary_key=True,
    )

    batch_number = db.Column(
        db.String(50),
        nullable=False,
        unique=True,
        index=True,
    )

    file_name = db.Column(
        db.String(255),
        nullable=False,
    )

    file_type = db.Column(
        db.String(20),
        nullable=False,
    )

    total_rows = db.Column(
        db.Integer,
        nullable=False,
        default=0,
    )

    valid_rows = db.Column(
        db.Integer,
        nullable=False,
        default=0,
    )

    invalid_rows = db.Column(
        db.Integer,
        nullable=False,
        default=0,
    )

    duplicate_rows = db.Column(
        db.Integer,
        nullable=False,
        default=0,
    )

    status = db.Column(
        db.Enum(
            "UPLOADED",
            "VALIDATING",
            "VALIDATED",
            "FAILED",
            "COMMITTED",
            "CANCELLED",
            name="import_batch_status",
        ),
        nullable=False,
        default="UPLOADED",
        index=True,
    )

    error_message = db.Column(
        db.Text,
        nullable=True,
    )

    uploaded_by = db.Column(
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
        index=True,
    )

    updated_at = db.Column(
        db.DateTime,
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    uploader = db.relationship(
        "User",
        backref=db.backref(
            "import_batches",
            lazy=True,
        ),
    )

    def __repr__(self):
        return f"<ImportBatch {self.batch_number}>"

    def to_dict(self):
        return {
            "id": self.id,
            "batch_number": self.batch_number,
            "file_name": self.file_name,
            "file_type": self.file_type,
            "total_rows": self.total_rows,
            "valid_rows": self.valid_rows,
            "invalid_rows": self.invalid_rows,
            "duplicate_rows": self.duplicate_rows,
            "status": self.status,
            "error_message": self.error_message,
            "uploaded_by": self.uploaded_by,
            "uploaded_by_name": (
                self.uploader.full_name
                if self.uploader
                else None
            ),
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