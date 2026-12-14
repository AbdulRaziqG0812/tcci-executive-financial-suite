import csv
import io
import os
import uuid
from datetime import datetime
from decimal import Decimal, InvalidOperation

from flask import current_app
from werkzeug.utils import secure_filename

from ..extensions import db
from ..models import (
    AuditLog,
    Category,
    Department,
    ImportBatch,
    ImportRow,
    Project,
    Transaction,
)


# =========================================================
# CONSTANTS
# =========================================================

ALLOWED_EXTENSIONS = {"csv"}

MAX_FILE_SIZE = 10 * 1024 * 1024

MAX_PREVIEW_ROWS = 50

REQUIRED_FIELDS = {
    "transaction_type",
    "transaction_date",
    "description",
    "amount",
}

SUPPORTED_FIELDS = {
    "transaction_number",
    "transaction_type",
    "transaction_date",
    "description",
    "amount",
    "tax_amount",
    "currency",
    "category_id",
    "category_code",
    "category_name",
    "project_id",
    "project_code",
    "project_name",
    "department_id",
    "department_code",
    "department_name",
    "payment_status",
    "payment_date",
    "approval_status",
    "reference_number",
    "notes",
}


# =========================================================
# GENERAL HELPERS
# =========================================================

def _clean_string(value):
    if value is None:
        return ""

    return str(value).strip()


def _normalize_header(value):
    value = _clean_string(value).lower()

    replacements = {
        " ": "_",
        "-": "_",
        "/": "_",
        ".": "_",
    }

    for old, new in replacements.items():
        value = value.replace(old, new)

    return value


def _allowed_file(filename):
    if not filename:
        return False

    extension = filename.rsplit(
        ".",
        1,
    )[-1].lower()

    return extension in ALLOWED_EXTENSIONS


def _generate_batch_number():
    timestamp = datetime.now().strftime(
        "%Y%m%d%H%M%S"
    )

    random_part = uuid.uuid4().hex[:6].upper()

    return f"IMP-{timestamp}-{random_part}"


def _generate_transaction_number():
    timestamp = datetime.now().strftime(
        "%Y%m%d%H%M%S"
    )

    random_part = uuid.uuid4().hex[:8].upper()

    return (
        f"TRX-IMP-{timestamp}-{random_part}"
    )


def _parse_decimal(value, field_name):
    value = _clean_string(value)

    if not value:
        raise ValueError(
            f"{field_name} is required."
        )

    try:
        amount = Decimal(
            value.replace(",", "")
        )

    except InvalidOperation:
        raise ValueError(
            f"{field_name} must be a valid number."
        )

    if amount <= 0:
        raise ValueError(
            f"{field_name} must be greater than zero."
        )

    return amount


def _parse_tax(value):
    value = _clean_string(value)

    if not value:
        return Decimal("0.00")

    try:
        tax = Decimal(
            value.replace(",", "")
        )

    except InvalidOperation:
        raise ValueError(
            "tax_amount must be a valid number."
        )

    if tax < 0:
        raise ValueError(
            "tax_amount cannot be negative."
        )

    return tax


def _parse_date(value, field_name):
    value = _clean_string(value)

    if not value:
        return None

    formats = [
        "%Y-%m-%d",
        "%d-%m-%Y",
        "%d/%m/%Y",
        "%m/%d/%Y",
    ]

    for date_format in formats:
        try:
            return datetime.strptime(
                value,
                date_format,
            ).date()

        except ValueError:
            continue

    raise ValueError(
        f"{field_name} must be a valid date."
    )


def _parse_transaction_type(value):
    value = _clean_string(value).upper()

    aliases = {
        "INCOME": "REVENUE",
        "SALE": "REVENUE",
        "SALES": "REVENUE",
        "REVENUE": "REVENUE",
        "EXPENSE": "EXPENSE",
        "COST": "EXPENSE",
        "EXPENSES": "EXPENSE",
    }

    transaction_type = aliases.get(value)

    if not transaction_type:
        raise ValueError(
            "transaction_type must be REVENUE or EXPENSE."
        )

    return transaction_type


def _parse_payment_status(value):
    value = _clean_string(value).upper()

    if not value:
        return "PENDING"

    allowed = {
        "PENDING",
        "PAID",
        "PARTIALLY_PAID",
        "OVERDUE",
        "CANCELLED",
    }

    if value not in allowed:
        raise ValueError(
            "Invalid payment_status."
        )

    return value


def _parse_approval_status(value):
    value = _clean_string(value).upper()

    if not value:
        return "PENDING"

    allowed = {
        "PENDING",
        "APPROVED",
        "REJECTED",
        "VOID",
    }

    if value not in allowed:
        raise ValueError(
            "Invalid approval_status."
        )

    return value


def _calculate_net_amount(
    transaction_type,
    amount,
    tax_amount,
):
    if transaction_type == "REVENUE":
        return amount - tax_amount

    return amount + tax_amount


# =========================================================
# FILE STORAGE
# =========================================================

def _get_upload_directory():
    upload_directory = os.path.join(
        current_app.root_path,
        "..",
        "uploads",
    )

    upload_directory = os.path.abspath(
        upload_directory
    )

    os.makedirs(
        upload_directory,
        exist_ok=True,
    )

    return upload_directory


def _save_uploaded_file(file_storage):
    original_filename = secure_filename(
        file_storage.filename
    )

    if not original_filename:
        raise ValueError(
            "Invalid file name."
        )

    if not _allowed_file(original_filename):
        raise ValueError(
            "Only CSV files are allowed."
        )

    file_storage.stream.seek(0)

    file_content = file_storage.read()

    if not file_content:
        raise ValueError(
            "The uploaded file is empty."
        )

    if len(file_content) > MAX_FILE_SIZE:
        raise ValueError(
            "CSV file size cannot exceed 10 MB."
        )

    try:
        file_content.decode(
            "utf-8-sig"
        )

    except UnicodeDecodeError:
        raise ValueError(
            "CSV file must use UTF-8 encoding."
        )

    extension = os.path.splitext(
        original_filename
    )[1].lower()

    stored_filename = (
        f"{uuid.uuid4().hex}{extension}"
    )

    upload_directory = (
        _get_upload_directory()
    )

    stored_path = os.path.join(
        upload_directory,
        stored_filename,
    )

    with open(
        stored_path,
        "wb",
    ) as output_file:
        output_file.write(
            file_content
        )

    return (
        original_filename,
        stored_filename,
        stored_path,
        file_content,
    )


# =========================================================
# CSV PARSING
# =========================================================

def _parse_csv_content(file_content):
    try:
        decoded_content = file_content.decode(
            "utf-8-sig"
        )

    except UnicodeDecodeError:
        raise ValueError(
            "Unable to decode CSV file."
        )

    stream = io.StringIO(
        decoded_content
    )

    reader = csv.DictReader(stream)

    if not reader.fieldnames:
        raise ValueError(
            "CSV file must contain a header row."
        )

    headers = [
        _normalize_header(header)
        for header in reader.fieldnames
        if header
    ]

    if not headers:
        raise ValueError(
            "CSV file contains no valid columns."
        )

    rows = []

    for row_number, row in enumerate(
        reader,
        start=2,
    ):
        normalized_row = {}

        for original_key, value in row.items():
            if original_key is None:
                continue

            normalized_key = _normalize_header(
                original_key
            )

            normalized_row[
                normalized_key
            ] = _clean_string(value)

        if not any(
            normalized_row.values()
        ):
            continue

        rows.append(
            {
                "row_number": row_number,
                "data": normalized_row,
            }
        )

    if not rows:
        raise ValueError(
            "CSV file does not contain any data rows."
        )

    return headers, rows


# =========================================================
# BATCH CREATION
# =========================================================

def create_import_batch(
    file_storage,
    user,
):
    (
        original_filename,
        stored_filename,
        stored_path,
        file_content,
    ) = _save_uploaded_file(
        file_storage
    )

    try:
        headers, rows = _parse_csv_content(
            file_content
        )

    except Exception:
        if os.path.exists(stored_path):
            os.remove(stored_path)

        raise

    batch = ImportBatch(
        batch_number=_generate_batch_number(),
        file_name=original_filename,
        file_type="CSV",
        total_rows=len(rows),
        valid_rows=0,
        invalid_rows=0,
        duplicate_rows=0,
        status="UPLOADED",
        uploaded_by=user.id,
    )

    db.session.add(batch)
    db.session.flush()

    for item in rows:
        import_row = ImportRow(
            batch_id=batch.id,
            row_number=item["row_number"],
            raw_data=item["data"],
            mapped_data=None,
            status="PENDING",
            error_message=None,
            transaction_id=None,
        )

        db.session.add(import_row)

    audit_log = AuditLog(
        user_id=user.id,
        action="IMPORT_UPLOADED",
        resource_type="IMPORT_BATCH",
        resource_id=str(batch.id),
        description=(
            f"CSV import batch {batch.batch_number} "
            f"uploaded with {len(rows)} rows."
        ),
        new_values={
            "batch_number": batch.batch_number,
            "file_name": original_filename,
            "stored_file": stored_filename,
            "total_rows": len(rows),
        },
    )

    db.session.add(audit_log)

    db.session.commit()

    return get_import_batch(
        batch.id
    )


# =========================================================
# GET BATCH
# =========================================================

def get_import_batch(batch_id):
    batch = db.session.get(
        ImportBatch,
        batch_id,
    )

    if not batch:
        return None

    return batch


def get_import_batches():
    return (
        ImportBatch.query
        .order_by(
            ImportBatch.created_at.desc()
        )
        .all()
    )


# =========================================================
# COLUMN MAPPING
# =========================================================

def apply_mapping(
    batch_id,
    mapping,
    user,
):
    batch = get_import_batch(
        batch_id
    )

    if not batch:
        raise ValueError(
            "Import batch not found."
        )

    if batch.status not in {
        "UPLOADED",
        "VALIDATING",
        "VALIDATED",
    }:
        raise ValueError(
            "Column mapping is not available for this batch."
        )

    if not isinstance(mapping, dict):
        raise ValueError(
            "Mapping must be an object."
        )

    normalized_mapping = {}

    for csv_column, target_field in mapping.items():
        csv_column = _normalize_header(
            csv_column
        )

        target_field = _normalize_header(
            target_field
        )

        if target_field not in SUPPORTED_FIELDS:
            raise ValueError(
                f"Unsupported mapping field: {target_field}"
            )

        normalized_mapping[
            csv_column
        ] = target_field

    rows = (
        ImportRow.query
        .filter_by(
            batch_id=batch.id
        )
        .order_by(
            ImportRow.row_number.asc()
        )
        .all()
    )

    mapped_fields = set(
        normalized_mapping.values()
    )

    missing_required = (
        REQUIRED_FIELDS
        - mapped_fields
    )

    if missing_required:
        raise ValueError(
            "Required fields are missing: "
            + ", ".join(
                sorted(missing_required)
            )
        )

    for row in rows:
        raw_data = row.raw_data or {}

        mapped_data = {}

        for source_column, target_field in (
            normalized_mapping.items()
        ):
            mapped_data[target_field] = (
                raw_data.get(
                    source_column,
                    "",
                )
            )

        row.mapped_data = mapped_data
        row.status = "PENDING"
        row.error_message = None

    batch.status = "UPLOADED"

    audit_log = AuditLog(
        user_id=user.id,
        action="IMPORT_MAPPED",
        resource_type="IMPORT_BATCH",
        resource_id=str(batch.id),
        description=(
            f"Column mapping applied to "
            f"import batch {batch.batch_number}."
        ),
        new_values={
            "mapping": normalized_mapping,
        },
    )

    db.session.add(audit_log)

    db.session.commit()

    return batch


# =========================================================
# LOOKUP HELPERS
# =========================================================

def _find_category(data):
    category_id = _clean_string(
        data.get("category_id")
    )

    category_code = _clean_string(
        data.get("category_code")
    )

    category_name = _clean_string(
        data.get("category_name")
    )

    category = None

    if category_id:
        try:
            category = db.session.get(
                Category,
                int(category_id),
            )

        except (ValueError, TypeError):
            raise ValueError(
                "category_id must be a valid integer."
            )

    elif category_code:
        category = (
            Category.query
            .filter_by(
                code=category_code
            )
            .first()
        )

    elif category_name:
        category = (
            Category.query
            .filter(
                db.func.lower(
                    Category.name
                )
                == category_name.lower()
            )
            .first()
        )

    if not category:
        raise ValueError(
            "Category could not be found."
        )

    if not category.is_active:
        raise ValueError(
            "Selected category is inactive."
        )

    return category


def _find_project(data):
    project_id = _clean_string(
        data.get("project_id")
    )

    project_code = _clean_string(
        data.get("project_code")
    )

    project_name = _clean_string(
        data.get("project_name")
    )

    if not any(
        [
            project_id,
            project_code,
            project_name,
        ]
    ):
        return None

    project = None

    if project_id:
        try:
            project = db.session.get(
                Project,
                int(project_id),
            )

        except (ValueError, TypeError):
            raise ValueError(
                "project_id must be a valid integer."
            )

    elif project_code:
        project = (
            Project.query
            .filter_by(
                code=project_code
            )
            .first()
        )

    elif project_name:
        project = (
            Project.query
            .filter(
                db.func.lower(
                    Project.name
                )
                == project_name.lower()
            )
            .first()
        )

    if not project:
        raise ValueError(
            "Project could not be found."
        )

    if not project.is_active:
        raise ValueError(
            "Selected project is inactive."
        )

    return project


def _find_department(data):
    department_id = _clean_string(
        data.get("department_id")
    )

    department_code = _clean_string(
        data.get("department_code")
    )

    department_name = _clean_string(
        data.get("department_name")
    )

    if not any(
        [
            department_id,
            department_code,
            department_name,
        ]
    ):
        return None

    department = None

    if department_id:
        try:
            department = db.session.get(
                Department,
                int(department_id),
            )

        except (ValueError, TypeError):
            raise ValueError(
                "department_id must be a valid integer."
            )

    elif department_code:
        department = (
            Department.query
            .filter_by(
                code=department_code
            )
            .first()
        )

    elif department_name:
        department = (
            Department.query
            .filter(
                db.func.lower(
                    Department.name
                )
                == department_name.lower()
            )
            .first()
        )

    if not department:
        raise ValueError(
            "Department could not be found."
        )

    if not department.is_active:
        raise ValueError(
            "Selected department is inactive."
        )

    return department


# =========================================================
# ROW VALIDATION
# =========================================================

def validate_import_row(
    row,
    existing_transaction_numbers,
    file_transaction_numbers,
):
    data = dict(
        row.mapped_data or {}
    )

    errors = []

    transaction_number = _clean_string(
        data.get("transaction_number")
    )

    if not transaction_number:
        transaction_number = (
            _generate_transaction_number()
        )

        data["transaction_number"] = (
            transaction_number
        )

    elif (
        transaction_number
        in existing_transaction_numbers
    ):
        errors.append(
            "Transaction number already exists."
        )

    if (
        transaction_number
        in file_transaction_numbers
    ):
        errors.append(
            "Duplicate transaction number found in import file."
        )

    file_transaction_numbers.add(
        transaction_number
    )

    try:
        transaction_type = (
            _parse_transaction_type(
                data.get("transaction_type")
            )
        )

        data["transaction_type"] = (
            transaction_type
        )

    except ValueError as exc:
        errors.append(str(exc))

    try:
        transaction_date = _parse_date(
            data.get("transaction_date"),
            "transaction_date",
        )

        if not transaction_date:
            errors.append(
                "transaction_date is required."
            )

        else:
            data["transaction_date"] = (
                transaction_date.isoformat()
            )

    except ValueError as exc:
        errors.append(str(exc))

    description = _clean_string(
        data.get("description")
    )

    if not description:
        errors.append(
            "description is required."
        )

    elif len(description) > 500:
        errors.append(
            "description cannot exceed 500 characters."
        )

    data["description"] = description

    try:
        amount = _parse_decimal(
            data.get("amount"),
            "amount",
        )

        data["amount"] = str(
            amount.quantize(
                Decimal("0.01")
            )
        )

    except ValueError as exc:
        errors.append(str(exc))
        amount = Decimal("0.00")

    try:
        tax_amount = _parse_tax(
            data.get("tax_amount")
        )

        data["tax_amount"] = str(
            tax_amount.quantize(
                Decimal("0.01")
            )
        )

    except ValueError as exc:
        errors.append(str(exc))
        tax_amount = Decimal("0.00")

    currency = (
        _clean_string(
            data.get("currency")
        )
        or "PKR"
    ).upper()

    if len(currency) != 3:
        errors.append(
            "currency must be a 3-letter currency code."
        )

    data["currency"] = currency

    try:
        category = _find_category(
            data
        )

        data["category_id"] = category.id

    except ValueError as exc:
        errors.append(str(exc))

    try:
        project = _find_project(
            data
        )

        data["project_id"] = (
            project.id
            if project
            else None
        )

    except ValueError as exc:
        errors.append(str(exc))

    try:
        department = _find_department(
            data
        )

        data["department_id"] = (
            department.id
            if department
            else None
        )

    except ValueError as exc:
        errors.append(str(exc))

    try:
        payment_status = (
            _parse_payment_status(
                data.get("payment_status")
            )
        )

        data["payment_status"] = (
            payment_status
        )

    except ValueError as exc:
        errors.append(str(exc))

    payment_date_value = _clean_string(
        data.get("payment_date")
    )

    if payment_date_value:
        try:
            payment_date = _parse_date(
                payment_date_value,
                "payment_date",
            )

            data["payment_date"] = (
                payment_date.isoformat()
            )

            transaction_date_value = (
                data.get(
                    "transaction_date"
                )
            )

            if transaction_date_value:
                transaction_date = (
                    datetime.strptime(
                        transaction_date_value,
                        "%Y-%m-%d",
                    ).date()
                )

                if payment_date < transaction_date:
                    errors.append(
                        "payment_date cannot be before transaction_date."
                    )

        except ValueError as exc:
            errors.append(str(exc))

    else:
        data["payment_date"] = None

    try:
        approval_status = (
            _parse_approval_status(
                data.get("approval_status")
            )
        )

        data["approval_status"] = (
            approval_status
        )

    except ValueError as exc:
        errors.append(str(exc))

    if amount > 0:
        net_amount = _calculate_net_amount(
            data.get(
                "transaction_type"
            ),
            amount,
            tax_amount,
        )

        if net_amount < 0:
            errors.append(
                "Calculated net amount cannot be negative."
            )

        data["net_amount"] = str(
            net_amount.quantize(
                Decimal("0.01")
            )
        )

    reference_number = _clean_string(
        data.get("reference_number")
    )

    if len(reference_number) > 150:
        errors.append(
            "reference_number cannot exceed 150 characters."
        )

    data["reference_number"] = (
        reference_number or None
    )

    notes = _clean_string(
        data.get("notes")
    )

    data["notes"] = (
        notes or None
    )

    row.mapped_data = data

    if errors:
        row.status = "INVALID"
        row.error_message = "; ".join(
            errors
        )

        return False, errors

    row.status = "VALID"
    row.error_message = None

    return True, []


# =========================================================
# VALIDATE BATCH
# =========================================================

def validate_import_batch(
    batch_id,
    user,
):
    batch = get_import_batch(
        batch_id
    )

    if not batch:
        raise ValueError(
            "Import batch not found."
        )

    if batch.status in {
        "COMMITTED",
        "CANCELLED",
    }:
        raise ValueError(
            "This import batch can no longer be validated."
        )

    rows = (
        ImportRow.query
        .filter_by(
            batch_id=batch.id
        )
        .order_by(
            ImportRow.row_number.asc()
        )
        .all()
    )

    if not rows:
        raise ValueError(
            "Import batch contains no rows."
        )

    batch.status = "VALIDATING"

    existing_numbers = {
        value[0]
        for value in (
            db.session.query(
                Transaction.transaction_number
            ).all()
        )
    }

    file_transaction_numbers = set()

    valid_count = 0
    invalid_count = 0
    duplicate_count = 0

    for row in rows:
        if not row.mapped_data:
            row.status = "INVALID"
            row.error_message = (
                "Column mapping has not been applied."
            )

            invalid_count += 1
            continue

        was_valid, errors = (
            validate_import_row(
                row,
                existing_numbers,
                file_transaction_numbers,
            )
        )

        if was_valid:
            valid_count += 1

        else:
            invalid_count += 1

            if any(
                "duplicate" in error.lower()
                or "already exists" in error.lower()
                for error in errors
            ):
                row.status = "DUPLICATE"
                duplicate_count += 1

    batch.total_rows = len(rows)
    batch.valid_rows = valid_count
    batch.invalid_rows = invalid_count
    batch.duplicate_rows = duplicate_count

    if valid_count > 0:
        batch.status = "VALIDATED"

        batch.error_message = None

    else:
        batch.status = "FAILED"

        batch.error_message = (
            "No valid rows are available for import."
        )

    audit_log = AuditLog(
        user_id=user.id,
        action="IMPORT_VALIDATED",
        resource_type="IMPORT_BATCH",
        resource_id=str(batch.id),
        description=(
            f"Import batch {batch.batch_number} "
            f"validated."
        ),
        new_values={
            "total_rows": batch.total_rows,
            "valid_rows": batch.valid_rows,
            "invalid_rows": batch.invalid_rows,
            "duplicate_rows": batch.duplicate_rows,
            "status": batch.status,
        },
    )

    db.session.add(audit_log)

    db.session.commit()

    return batch


# =========================================================
# PREVIEW
# =========================================================

def get_import_preview(
    batch_id,
    limit=MAX_PREVIEW_ROWS,
):
    batch = get_import_batch(
        batch_id
    )

    if not batch:
        return None

    try:
        limit = int(limit)

    except (ValueError, TypeError):
        limit = MAX_PREVIEW_ROWS

    limit = max(
        1,
        min(
            limit,
            MAX_PREVIEW_ROWS,
        ),
    )

    rows = (
        ImportRow.query
        .filter_by(
            batch_id=batch.id
        )
        .order_by(
            ImportRow.row_number.asc()
        )
        .limit(limit)
        .all()
    )

    return rows


# =========================================================
# ERROR ROWS
# =========================================================

def get_import_errors(batch_id):
    batch = get_import_batch(
        batch_id
    )

    if not batch:
        return None

    return (
        ImportRow.query
        .filter(
            ImportRow.batch_id == batch.id,
            ImportRow.status.in_(
                [
                    "INVALID",
                    "DUPLICATE",
                ]
            ),
        )
        .order_by(
            ImportRow.row_number.asc()
        )
        .all()
    )


# =========================================================
# COMMIT LOOKUP HELPERS
# =========================================================

def _resolve_category_for_commit(data):
    category_id = data.get(
        "category_id"
    )

    if category_id not in (
        None,
        "",
    ):
        try:
            category = db.session.get(
                Category,
                int(category_id),
            )

        except (
            ValueError,
            TypeError,
        ):
            category = None

        if category:
            if not category.is_active:
                raise ValueError(
                    "Selected category is inactive."
                )

            return category

    category_code = _clean_string(
        data.get("category_code")
    )

    if category_code:
        category = (
            Category.query
            .filter_by(
                code=category_code
            )
            .first()
        )

        if category:
            if not category.is_active:
                raise ValueError(
                    "Selected category is inactive."
                )

            return category

    category_name = _clean_string(
        data.get("category_name")
    )

    if category_name:
        category = (
            Category.query
            .filter(
                db.func.lower(
                    Category.name
                )
                == category_name.lower()
            )
            .first()
        )

        if category:
            if not category.is_active:
                raise ValueError(
                    "Selected category is inactive."
                )

            return category

    raise ValueError(
        "Category could not be resolved during import commit."
    )


def _resolve_project_for_commit(data):
    project_id = data.get(
        "project_id"
    )

    if project_id not in (
        None,
        "",
    ):
        try:
            project = db.session.get(
                Project,
                int(project_id),
            )

        except (
            ValueError,
            TypeError,
        ):
            project = None

        if project:
            if not project.is_active:
                raise ValueError(
                    "Selected project is inactive."
                )

            return project

    project_code = _clean_string(
        data.get("project_code")
    )

    if project_code:
        project = (
            Project.query
            .filter_by(
                code=project_code
            )
            .first()
        )

        if project:
            if not project.is_active:
                raise ValueError(
                    "Selected project is inactive."
                )

            return project

    project_name = _clean_string(
        data.get("project_name")
    )

    if project_name:
        project = (
            Project.query
            .filter(
                db.func.lower(
                    Project.name
                )
                == project_name.lower()
            )
            .first()
        )

        if project:
            if not project.is_active:
                raise ValueError(
                    "Selected project is inactive."
                )

            return project

    return None


def _resolve_department_for_commit(data):
    department_id = data.get(
        "department_id"
    )

    if department_id not in (
        None,
        "",
    ):
        try:
            department = db.session.get(
                Department,
                int(department_id),
            )

        except (
            ValueError,
            TypeError,
        ):
            department = None

        if department:
            if not department.is_active:
                raise ValueError(
                    "Selected department is inactive."
                )

            return department

    department_code = _clean_string(
        data.get("department_code")
    )

    if department_code:
        department = (
            Department.query
            .filter_by(
                code=department_code
            )
            .first()
        )

        if department:
            if not department.is_active:
                raise ValueError(
                    "Selected department is inactive."
                )

            return department

    department_name = _clean_string(
        data.get("department_name")
    )

    if department_name:
        department = (
            Department.query
            .filter(
                db.func.lower(
                    Department.name
                )
                == department_name.lower()
            )
            .first()
        )

        if department:
            if not department.is_active:
                raise ValueError(
                    "Selected department is inactive."
                )

            return department

    return None


# =========================================================
# COMMIT IMPORT
# =========================================================

def commit_import_batch(
    batch_id,
    user,
):
    batch = get_import_batch(
        batch_id
    )

    if not batch:
        raise ValueError(
            "Import batch not found."
        )

    if batch.status != "VALIDATED":
        raise ValueError(
            "Only a validated import batch can be committed."
        )

    rows = (
        ImportRow.query
        .filter_by(
            batch_id=batch.id,
            status="VALID",
        )
        .order_by(
            ImportRow.row_number.asc()
        )
        .all()
    )

    if not rows:
        raise ValueError(
            "No valid rows are available for import."
        )

    imported_count = 0
    duplicate_count = 0

    try:
        for row in rows:
            data = dict(
                row.mapped_data or {}
            )

            transaction_number = (
                _clean_string(
                    data.get(
                        "transaction_number"
                    )
                )
                or _generate_transaction_number()
            )

            existing_transaction = (
                Transaction.query
                .filter_by(
                    transaction_number=transaction_number
                )
                .first()
            )

            if existing_transaction:
                row.status = "DUPLICATE"
                row.error_message = (
                    "Transaction number already exists."
                )

                duplicate_count += 1

                continue

            transaction_type = _parse_transaction_type(
                data.get(
                    "transaction_type"
                )
            )

            amount = _parse_decimal(
                data.get("amount"),
                "amount",
            )

            tax_amount = _parse_tax(
                data.get("tax_amount")
            )

            net_amount = _calculate_net_amount(
                transaction_type,
                amount,
                tax_amount,
            )

            if net_amount < 0:
                raise ValueError(
                    "Calculated net amount cannot be negative."
                )

            transaction_date = _parse_date(
                data.get(
                    "transaction_date"
                ),
                "transaction_date",
            )

            if not transaction_date:
                raise ValueError(
                    "transaction_date is required."
                )

            payment_date = None

            if data.get(
                "payment_date"
            ):
                payment_date = _parse_date(
                    data.get(
                        "payment_date"
                    ),
                    "payment_date",
                )

                if payment_date < transaction_date:
                    raise ValueError(
                        "payment_date cannot be before transaction_date."
                    )

            category = (
                _resolve_category_for_commit(
                    data
                )
            )

            project = (
                _resolve_project_for_commit(
                    data
                )
            )

            department = (
                _resolve_department_for_commit(
                    data
                )
            )

            payment_status = (
                _parse_payment_status(
                    data.get(
                        "payment_status"
                    )
                )
            )

            reference_number = _clean_string(
                data.get(
                    "reference_number"
                )
            )

            notes = _clean_string(
                data.get(
                    "notes"
                )
            )

            transaction = Transaction(
                transaction_number=transaction_number,
                transaction_type=transaction_type,
                transaction_date=transaction_date,
                description=_clean_string(
                    data.get(
                        "description"
                    )
                ),
                amount=amount,
                tax_amount=tax_amount,
                net_amount=net_amount,
                currency=(
                    _clean_string(
                        data.get(
                            "currency"
                        )
                    )
                    or "PKR"
                ).upper(),
                category_id=category.id,
                project_id=(
                    project.id
                    if project
                    else None
                ),
                department_id=(
                    department.id
                    if department
                    else None
                ),
                payment_status=payment_status,
                payment_date=payment_date,
                approval_status="PENDING",
                reference_number=(
                    reference_number
                    or None
                ),
                notes=(
                    notes
                    or None
                ),
                created_by=user.id,
                updated_by=user.id,
            )

            db.session.add(
                transaction
            )

            db.session.flush()

            row.transaction_id = (
                transaction.id
            )

            row.status = "IMPORTED"
            row.error_message = None

            imported_count += 1

        if imported_count == 0:
            raise ValueError(
                "No transactions could be imported."
            )

        batch.status = "COMMITTED"

        batch.valid_rows = imported_count

        batch.duplicate_rows = (
            batch.duplicate_rows
            + duplicate_count
        )

        audit_log = AuditLog(
            user_id=user.id,
            action="IMPORT_COMMITTED",
            resource_type="IMPORT_BATCH",
            resource_id=str(batch.id),
            description=(
                f"Import batch {batch.batch_number} "
                f"committed successfully."
            ),
            new_values={
                "batch_number": batch.batch_number,
                "imported_rows": imported_count,
                "total_rows": batch.total_rows,
                "invalid_rows": batch.invalid_rows,
                "duplicate_rows": batch.duplicate_rows,
                "status": batch.status,
            },
        )

        db.session.add(
            audit_log
        )

        db.session.commit()

    except Exception:
        db.session.rollback()
        raise

    return batch


# =========================================================
# CANCEL IMPORT
# =========================================================

def cancel_import_batch(
    batch_id,
    user,
):
    batch = get_import_batch(
        batch_id
    )

    if not batch:
        raise ValueError(
            "Import batch not found."
        )

    if batch.status == "COMMITTED":
        raise ValueError(
            "A committed import cannot be cancelled."
        )

    if batch.status == "CANCELLED":
        raise ValueError(
            "Import batch is already cancelled."
        )

    batch.status = "CANCELLED"

    audit_log = AuditLog(
        user_id=user.id,
        action="IMPORT_CANCELLED",
        resource_type="IMPORT_BATCH",
        resource_id=str(batch.id),
        description=(
            f"Import batch {batch.batch_number} "
            f"was cancelled."
        ),
    )

    db.session.add(
        audit_log
    )

    db.session.commit()

    return batch