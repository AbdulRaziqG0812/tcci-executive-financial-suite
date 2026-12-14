from flask import Blueprint, g, jsonify, request

from ..extensions import db
from ..middleware.auth import roles_required
from ..services.import_service import (
    apply_mapping,
    cancel_import_batch,
    commit_import_batch,
    create_import_batch,
    get_import_batch,
    get_import_batches,
    get_import_errors,
    get_import_preview,
    validate_import_batch,
)


imports_bp = Blueprint(
    "imports",
    __name__,
)


# =========================================================
# SERIALIZATION HELPERS
# =========================================================

def serialize_batch(batch):
    if not batch:
        return None

    return {
        "id": batch.id,
        "batch_number": batch.batch_number,
        "file_name": batch.file_name,
        "file_type": batch.file_type,
        "total_rows": batch.total_rows,
        "valid_rows": batch.valid_rows,
        "invalid_rows": batch.invalid_rows,
        "duplicate_rows": batch.duplicate_rows,
        "status": batch.status,
        "error_message": batch.error_message,
        "uploaded_by": batch.uploaded_by,
        "created_at": (
            batch.created_at.isoformat()
            if batch.created_at
            else None
        ),
        "updated_at": (
            batch.updated_at.isoformat()
            if batch.updated_at
            else None
        ),
    }


def serialize_row(row):
    return {
        "id": row.id,
        "batch_id": row.batch_id,
        "row_number": row.row_number,
        "raw_data": row.raw_data,
        "mapped_data": row.mapped_data,
        "status": row.status,
        "error_message": row.error_message,
        "transaction_id": row.transaction_id,
        "created_at": (
            row.created_at.isoformat()
            if row.created_at
            else None
        ),
        "updated_at": (
            row.updated_at.isoformat()
            if row.updated_at
            else None
        ),
    }


# =========================================================
# UPLOAD CSV
# =========================================================

@imports_bp.post("/upload")
@roles_required(
    "CEO",
    "ADMIN",
)
def upload_import():
    file = request.files.get("file")

    if not file:
        return (
            jsonify(
                {
                    "success": False,
                    "message": "CSV file is required.",
                }
            ),
            400,
        )

    try:
        batch = create_import_batch(
            file,
            g.current_user,
        )

        return (
            jsonify(
                {
                    "success": True,
                    "message": "CSV uploaded successfully.",
                    "data": serialize_batch(batch),
                }
            ),
            201,
        )

    except Exception as exc:
        db.session.rollback()

        return (
            jsonify(
                {
                    "success": False,
                    "message": str(exc),
                }
            ),
            400,
        )


# =========================================================
# LIST IMPORT HISTORY
# =========================================================

@imports_bp.get("")
@roles_required(
    "CEO",
    "CFO",
    "ADMIN",
)
def list_imports():
    try:
        batches = get_import_batches()

        return (
            jsonify(
                {
                    "success": True,
                    "data": [
                        serialize_batch(batch)
                        for batch in batches
                    ],
                }
            ),
            200,
        )

    except Exception as exc:
        return (
            jsonify(
                {
                    "success": False,
                    "message": str(exc),
                }
            ),
            500,
        )


# =========================================================
# GET SINGLE IMPORT BATCH
# =========================================================

@imports_bp.get("/<int:batch_id>")
@roles_required(
    "CEO",
    "CFO",
    "ADMIN",
)
def get_import(batch_id):
    batch = get_import_batch(
        batch_id
    )

    if not batch:
        return (
            jsonify(
                {
                    "success": False,
                    "message": "Import batch not found.",
                }
            ),
            404,
        )

    return (
        jsonify(
            {
                "success": True,
                "data": serialize_batch(batch),
            }
        ),
        200,
    )


# =========================================================
# APPLY COLUMN MAPPING
# =========================================================

@imports_bp.post(
    "/<int:batch_id>/mapping"
)
@roles_required(
    "CEO",
    "ADMIN",
)
def map_import_columns(batch_id):
    data = request.get_json(
        silent=True
    ) or {}

    mapping = data.get(
        "mapping"
    )

    if not isinstance(
        mapping,
        dict,
    ):
        return (
            jsonify(
                {
                    "success": False,
                    "message": "mapping must be an object.",
                }
            ),
            400,
        )

    try:
        batch = apply_mapping(
            batch_id,
            mapping,
            g.current_user,
        )

        return (
            jsonify(
                {
                    "success": True,
                    "message": (
                        "Column mapping "
                        "applied successfully."
                    ),
                    "data": serialize_batch(batch),
                }
            ),
            200,
        )

    except Exception as exc:
        db.session.rollback()

        return (
            jsonify(
                {
                    "success": False,
                    "message": str(exc),
                }
            ),
            400,
        )


# =========================================================
# PREVIEW IMPORT
# =========================================================

@imports_bp.get(
    "/<int:batch_id>/preview"
)
@roles_required(
    "CEO",
    "CFO",
    "ADMIN",
)
def preview_import(batch_id):
    batch = get_import_batch(
        batch_id
    )

    if not batch:
        return (
            jsonify(
                {
                    "success": False,
                    "message": "Import batch not found.",
                }
            ),
            404,
        )

    limit = request.args.get(
        "limit",
        50,
    )

    try:
        rows = get_import_preview(
            batch_id,
            limit,
        )

        return (
            jsonify(
                {
                    "success": True,
                    "data": {
                        "batch": serialize_batch(batch),
                        "rows": [
                            serialize_row(row)
                            for row in rows
                        ],
                    },
                }
            ),
            200,
        )

    except Exception as exc:
        return (
            jsonify(
                {
                    "success": False,
                    "message": str(exc),
                }
            ),
            500,
        )


# =========================================================
# VALIDATE IMPORT
# =========================================================

@imports_bp.post(
    "/<int:batch_id>/validate"
)
@roles_required(
    "CEO",
    "ADMIN",
)
def validate_import(batch_id):
    try:
        batch = validate_import_batch(
            batch_id,
            g.current_user,
        )

        return (
            jsonify(
                {
                    "success": True,
                    "message": (
                        "Import validation "
                        "completed."
                    ),
                    "data": serialize_batch(batch),
                }
            ),
            200,
        )

    except Exception as exc:
        db.session.rollback()

        return (
            jsonify(
                {
                    "success": False,
                    "message": str(exc),
                }
            ),
            400,
        )


# =========================================================
# IMPORT ERRORS
# =========================================================

@imports_bp.get(
    "/<int:batch_id>/errors"
)
@roles_required(
    "CEO",
    "CFO",
    "ADMIN",
)
def import_errors(batch_id):
    batch = get_import_batch(
        batch_id
    )

    if not batch:
        return (
            jsonify(
                {
                    "success": False,
                    "message": "Import batch not found.",
                }
            ),
            404,
        )

    try:
        rows = get_import_errors(
            batch_id
        )

        return (
            jsonify(
                {
                    "success": True,
                    "data": {
                        "batch": serialize_batch(batch),
                        "errors": [
                            serialize_row(row)
                            for row in rows
                        ],
                    },
                }
            ),
            200,
        )

    except Exception as exc:
        return (
            jsonify(
                {
                    "success": False,
                    "message": str(exc),
                }
            ),
            500,
        )


# =========================================================
# COMMIT IMPORT
# =========================================================

@imports_bp.post(
    "/<int:batch_id>/commit"
)
@roles_required(
    "CEO",
    "ADMIN",
)
def commit_import(batch_id):
    try:
        batch = commit_import_batch(
            batch_id,
            g.current_user,
        )

        return (
            jsonify(
                {
                    "success": True,
                    "message": (
                        "Import committed successfully."
                    ),
                    "data": serialize_batch(batch),
                }
            ),
            200,
        )

    except Exception as exc:
        db.session.rollback()

        return (
            jsonify(
                {
                    "success": False,
                    "message": str(exc),
                }
            ),
            400,
        )


# =========================================================
# CANCEL IMPORT
# =========================================================

@imports_bp.post(
    "/<int:batch_id>/cancel"
)
@roles_required(
    "CEO",
    "ADMIN",
)
def cancel_import(batch_id):
    try:
        batch = cancel_import_batch(
            batch_id,
            g.current_user,
        )

        return (
            jsonify(
                {
                    "success": True,
                    "message": (
                        "Import cancelled successfully."
                    ),
                    "data": serialize_batch(batch),
                }
            ),
            200,
        )

    except Exception as exc:
        db.session.rollback()

        return (
            jsonify(
                {
                    "success": False,
                    "message": str(exc),
                }
            ),
            400,
        )