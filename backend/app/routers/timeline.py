from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.email import Email

router = APIRouter(tags=["timeline"])


@router.get("/timeline")
def get_timeline(
    source_type: Optional[str] = Query(default=None),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
):
    query = db.query(Email)
    if source_type:
        query = query.filter(Email.source_type == source_type)

    rows = (
        query.order_by(Email.date_ts.desc().nullslast(), Email.id.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )

    return {
        "count": len(rows),
        "items": [
            {
                "id": row.id,
                "title": getattr(row, "subject", None),
                "source_type": row.source_type,
                "source_link": row.source_link,
                "date_ts": row.date_ts,
                "preview": (getattr(row, "body", "") or "")[:240],
            }
            for row in rows
        ],
    }