from collections import Counter

from fastapi import APIRouter
from sqlalchemy import func

from app.database import SessionLocal
from app.models.email import Email

router = APIRouter()

LABELS = {"email": "Emails", "drive": "Drive files", "pdf": "PDFs"}


@router.get("/sources")
def get_sources():
    column = getattr(Email, "source_type", None)  # added by a teammate later
    counts = Counter()

    with SessionLocal() as db:
        if column is None:
            counts["email"] = db.query(func.count(Email.id)).scalar()
        else:
            rows = db.query(column, func.count(Email.id)).group_by(column).all()
            for source_type, count in rows:
                counts[source_type or "email"] += count

    return [
        {"type": key, "label": LABELS.get(key, key), "count": count}
        for key, count in counts.items()
        if count
    ]