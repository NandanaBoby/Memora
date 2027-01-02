import logging

from fastapi import APIRouter, Query

from app.database import SessionLocal
from app.models.chunk import Chunk
from app.models.email import Email
from app.services.embedding_service import get_model
from app.services.llm_service import generate_answer

router = APIRouter()
logger = logging.getLogger(__name__)

MAX_DISTANCE = 0.65  # cosine distance: lower means more similar
NOT_FOUND = "I couldn't find relevant information in your data."


@router.get("/ask")
def ask(q: str = Query(..., min_length=1), top_k: int = Query(4, ge=1, le=20)):
    query_embedding = get_model().encode(q).tolist()
    distance = Chunk.embedding.cosine_distance(query_embedding).label("distance")

    with SessionLocal() as db:
        rows = (
            db.query(Chunk, Email, distance)
            .join(Email, Chunk.email_id == Email.id)
            .order_by(distance)
            .limit(top_k)
            .all()
        )
        sources = [
            {
                "chunk_text": chunk.text,
                "email_subject": email.subject,
                "email_sender": email.sender,
                "email_date": email.date,
                "source_type": getattr(email, "source_type", None) or "email",
                "source_link": getattr(email, "source_link", None)
                or (
                    f"https://mail.google.com/mail/u/0/#all/{email.gmail_id}"
                    if (getattr(email, "source_type", None) or "email") == "email"
                    else None
                ),
                "distance": float(dist),
            }
            for chunk, email, dist in rows
        ]

    if not any(s["distance"] <= MAX_DISTANCE for s in sources):
        return {"answer": NOT_FOUND, "sources": []}

    try:
        answer = generate_answer(q, sources)
    except Exception:
        logger.exception("LLM call failed")
        answer = "I found matching sources, but couldn't generate an answer. Please try again."

    return {"answer": answer, "sources": sources}