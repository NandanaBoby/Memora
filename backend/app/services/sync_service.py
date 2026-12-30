import sys

from sqlalchemy import or_

from app.database import SessionLocal
from app.models.chunk import Chunk
from app.models.email import Email
from app.services.gmail_service import get_gmail_service


def fetch_all_gmail_ids():
    """IDs of all mail in the account. Gmail leaves out Spam and Trash by default."""
    service = get_gmail_service()
    ids = set()
    page_token = None
    while True:
        response = service.users().messages().list(
            userId="me", maxResults=500, pageToken=page_token
        ).execute()
        ids.update(m["id"] for m in response.get("messages", []))
        page_token = response.get("nextPageToken")
        if not page_token:
            return ids


def remove_deleted_emails(apply=False):
    gmail_ids = fetch_all_gmail_ids()  # any API error stops here, before deleting
    if not gmail_ids:
        raise RuntimeError("Gmail returned no messages, so nothing was deleted.")

    with SessionLocal() as db:
        query = db.query(Email.id, Email.gmail_id, Email.subject)
        # Once source_type exists, never treat Drive files or PDFs as deleted mail
        source_type = getattr(Email, "source_type", None)
        if source_type is not None:
            query = query.filter(or_(source_type == "email", source_type.is_(None)))

        stale = [row for row in query.all() if row.gmail_id not in gmail_ids]
        for row in stale:
            print(f"- {row.subject}")

        if stale and apply:
            ids = [row.id for row in stale]
            db.query(Chunk).filter(Chunk.email_id.in_(ids)).delete(synchronize_session=False)
            db.query(Email).filter(Email.id.in_(ids)).delete(synchronize_session=False)
            db.commit()
            print(f"Deleted {len(stale)} email(s).")
        else:
            print(f"{len(stale)} email(s) to delete. Nothing has been changed.")


if __name__ == "__main__":
    remove_deleted_emails(apply="--apply" in sys.argv)