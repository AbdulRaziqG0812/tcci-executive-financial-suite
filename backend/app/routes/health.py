from datetime import datetime, timezone

from flask import Blueprint, jsonify

from ..extensions import db


health_bp = Blueprint("health", __name__)


@health_bp.get("/health")
def health_check():
    response = {
        "success": True,
        "application": "TCCI Executive Financial Suite",
        "status": "running",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }

    try:
        db.session.execute(db.text("SELECT 1"))

        response["database"] = {
            "status": "connected",
            "engine": "MySQL",
        }

        return jsonify(response), 200

    except Exception as exc:
        response["success"] = False
        response["status"] = "degraded"

        response["database"] = {
            "status": "disconnected",
            "engine": "MySQL",
            "error": str(exc),
        }

        return jsonify(response), 503