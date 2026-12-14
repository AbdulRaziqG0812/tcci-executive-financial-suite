from datetime import datetime, timezone

from ..extensions import db


class CashAccount(db.Model):
    __tablename__ = "cash_accounts"

    id = db.Column(
        db.Integer,
        primary_key=True,
    )

    name = db.Column(
        db.String(150),
        nullable=False,
        unique=True,
    )

    account_number = db.Column(
        db.String(100),
        nullable=True,
        unique=True,
    )

    account_type = db.Column(
        db.Enum(
            "BANK",
            "CASH",
            "PETTY_CASH",
            "OTHER",
            name="cash_account_type",
        ),
        nullable=False,
        default="BANK",
    )

    bank_name = db.Column(
        db.String(150),
        nullable=True,
    )

    currency = db.Column(
        db.String(10),
        nullable=False,
        default="PKR",
    )

    opening_balance = db.Column(
        db.Numeric(15, 2),
        nullable=False,
        default=0,
    )

    current_balance = db.Column(
        db.Numeric(15, 2),
        nullable=False,
        default=0,
    )

    is_active = db.Column(
        db.Boolean,
        nullable=False,
        default=True,
    )

    notes = db.Column(
        db.Text,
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
        return f"<CashAccount {self.name}>"

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "account_number": self.account_number,
            "account_type": self.account_type,
            "bank_name": self.bank_name,
            "currency": self.currency,
            "opening_balance": (
                float(self.opening_balance)
                if self.opening_balance is not None
                else 0.0
            ),
            "current_balance": (
                float(self.current_balance)
                if self.current_balance is not None
                else 0.0
            ),
            "is_active": self.is_active,
            "notes": self.notes,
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