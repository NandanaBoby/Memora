from datetime import datetime, timezone
from uuid import uuid4
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.email import Email
from app.services.pdf_service import extract_text_from_pdf

router = APIRouter(prefix="/ingest", tags=["ingestion"])


@router.post("/pdf")
async def ingest_pdf(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    raw_bytes = await file.read()
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="Uploaded PDF is empty.")

    try:
        extracted_text = extract_text_from_pdf(raw_bytes)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Failed to parse PDF: {exc}") from exc

    if not extracted_text.strip():
        raise HTTPException(
            status_code=400,
            detail="No selectable text found in PDF (scanned/image-only PDFs are not supported).",
        )

    record = Email(
        gmail_id=f"pdf_{uuid4().hex}",
        subject=file.filename,
        body=extracted_text,
        source_type="pdf_upload",
        source_link=None,
        date_ts=datetime.now(timezone.utc),
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    return {
        "id": record.id,
        "filename": file.filename,
        "source_type": record.source_type,
        "date_ts": record.date_ts,
        "chars_extracted": len(extracted_text),
    }