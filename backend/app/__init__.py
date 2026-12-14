from flask import Flask

from .config import Config
from .extensions import cors, db, migrate
from .middleware.error_handler import (
    register_error_handlers,
)
from .middleware.security import (
    register_security,
)


def create_app(config_class=Config):
    app = Flask(__name__)

    app.config.from_object(config_class)

    # =====================================================
    # SECURITY CONFIGURATION
    # =====================================================

    app.config["MAX_CONTENT_LENGTH"] = (
        10 * 1024 * 1024
    )

    app.config["JSON_SORT_KEYS"] = False

    # =====================================================
    # DATABASE / MIGRATION
    # =====================================================

    db.init_app(app)
    migrate.init_app(app, db)

    # =====================================================
    # CORS
    # =====================================================

    cors.init_app(
        app,
        resources={
            r"/api/*": {
                "origins": [
                    app.config["FRONTEND_URL"]
                ],
            }
        },
        supports_credentials=True,
    )

    # =====================================================
    # SECURITY MIDDLEWARE
    # =====================================================

    register_security(app)
    register_error_handlers(app)

    # =====================================================
    # MODELS
    # =====================================================

    from .models import (
        AuditLog,
        CashAccount,
        Category,
        Department,
        ImportBatch,
        ImportRow,
        Project,
        TaxSetting,
        Transaction,
        User,
    )

    # =====================================================
    # ROUTES
    # =====================================================

    from .routes.auth import auth_bp
    from .routes.audit_logs import audit_logs_bp
    from .routes.categories import categories_bp
    from .routes.cash_accounts import cash_accounts_bp
    from .routes.dashboard import dashboard_bp
    from .routes.departments import departments_bp
    from .routes.finance import finance_bp
    from .routes.health import health_bp
    from .routes.imports import imports_bp
    from .routes.projects import projects_bp
    from .routes.reports import reports_bp
    from .routes.tax import tax_bp
    from .routes.tax_settings import tax_settings_bp
    from .routes.transactions import transactions_bp
    from .routes.users import users_bp

    # =====================================================
    # BLUEPRINT REGISTRATION
    # =====================================================

    app.register_blueprint(
        health_bp,
        url_prefix="/api",
    )

    app.register_blueprint(
        auth_bp,
        url_prefix="/api/auth",
    )

    app.register_blueprint(
        users_bp,
        url_prefix="/api/users",
    )

    app.register_blueprint(
        departments_bp,
        url_prefix="/api/departments",
    )

    app.register_blueprint(
        categories_bp,
        url_prefix="/api/categories",
    )

    app.register_blueprint(
        projects_bp,
        url_prefix="/api/projects",
    )

    app.register_blueprint(
        transactions_bp,
        url_prefix="/api/transactions",
    )

    app.register_blueprint(
        cash_accounts_bp,
        url_prefix="/api/cash-accounts",
    )

    app.register_blueprint(
        finance_bp,
        url_prefix="/api/finance",
    )

    app.register_blueprint(
        tax_settings_bp,
        url_prefix="/api/tax-settings",
    )

    app.register_blueprint(
        tax_bp,
        url_prefix="/api/tax",
    )

    app.register_blueprint(
        imports_bp,
        url_prefix="/api/imports",
    )

    app.register_blueprint(
        audit_logs_bp,
        url_prefix="/api/audit-logs",
    )

    app.register_blueprint(
        dashboard_bp,
        url_prefix="/api/dashboard",
    )

    app.register_blueprint(
        reports_bp,
        url_prefix="/api/reports",
    )

    return app