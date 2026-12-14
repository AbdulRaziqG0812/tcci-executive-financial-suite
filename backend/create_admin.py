from getpass import getpass

from app import create_app
from app.extensions import db
from app.models import User


app = create_app()


def main():
    with app.app_context():
        existing_admin = (
            User.query
            .filter_by(role="ADMIN")
            .first()
        )

        if existing_admin:
            print(
                "An ADMIN user already exists:"
            )
            print(existing_admin.email)
            return

        print(
            "\nTCCI Executive Financial Suite"
        )
        print(
            "Create Initial ADMIN Account\n"
        )

        full_name = input(
            "Full name: "
        ).strip()

        email = input(
            "Email: "
        ).strip().lower()

        password = getpass(
            "Password: "
        )

        confirm_password = getpass(
            "Confirm password: "
        )

        if not full_name:
            print(
                "Error: Full name is required."
            )
            return

        if not email:
            print(
                "Error: Email is required."
            )
            return

        if not password:
            print(
                "Error: Password is required."
            )
            return

        if password != confirm_password:
            print(
                "Error: Passwords do not match."
            )
            return

        existing_email = (
            User.query
            .filter_by(email=email)
            .first()
        )

        if existing_email:
            print(
                "Error: This email already exists."
            )
            return

        admin = User(
            full_name=full_name,
            email=email,
            role="ADMIN",
            is_active=True,
        )

        admin.set_password(password)

        db.session.add(admin)
        db.session.commit()

        print(
            "\nADMIN account created successfully."
        )
        print(
            f"Email: {admin.email}"
        )
        print(
            "Role: ADMIN"
        )


if __name__ == "__main__":
    main()