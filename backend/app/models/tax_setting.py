from datetime import datetime, timezone

from ..extensions import db


class TaxSetting(db.Model):
    __tablename__ = "tax_settings"

    id = db.Column(
        db.Integer,
        primary_key=True,
    )

    name = db.Column(
        db.String(100),
        nullable=False,
        unique=True,
    )

    tax_type = db.Column(
        db.Enum(
            "INCOME_TAX",
            "SALES_TAX",
            "WITHHOLDING_TAX",
            "OTHER",
            name="tax_type",
        ),
        nullable=False,
    )

    rate = db.Column(
        db.Numeric(5, 2),
        nullable=False,
    )

    jurisdiction = db.Column(
        db.String(100),
        nullable=False,
        default="Pakistan",
    )

    effective_from = db.Column(
        db.Date,
        nullable=True,
    )

    effective_to = db.Column(
        db.Date,
        nullable=True,
    )

    is_active = db.Column(
        db.Boolean,
        nullable=False,
        default=True,
    )

    description = db.Column(
        db.String(255),
        nullable=True,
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

    def __repr__(self):
        return f"<TaxSetting {self.name}>"

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "tax_type": self.tax_type,
            "rate": (
                float(self.rate)
                if self.rate is not None
                else 0.0
            ),
            "jurisdiction": self.jurisdiction,
            "effective_from": (
                self.effective_from.isoformat()
                if self.effective_from
                else None
            ),
            "effective_to": (
                self.effective_to.isoformat()
                if self.effective_to
                else None
            ),
            "is_active": self.is_active,
            "description": self.description,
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