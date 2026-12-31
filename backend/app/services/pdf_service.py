import io
from pypdf import PdfReader


def extract_text_from_pdf(pdf_bytes: bytes) -> str:
    """Extract plain text from raw PDF bytes using pypdf."""
    reader = PdfReader(io.BytesIO(pdf_bytes))
    pages: list[str] = []
    for page in reader.pages:
        text = page.extract_text()
        if text:
            cleaned = text.strip()
            if cleaned:
                pages.append(cleaned)
    return "\n\n".join(pages)