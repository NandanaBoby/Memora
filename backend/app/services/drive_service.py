import io
from typing import Any

from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from googleapiclient.http import MediaIoBaseDownload

from app.services.pdf_service import extract_text_from_pdf


def _build_drive_service(creds: Credentials):
    return build("drive", "v3", credentials=creds, cache_discovery=False)


def list_drive_files(creds: Credentials, page_size: int = 20) -> list[dict[str, Any]]:
    """List Google Docs and PDF files from Drive."""
    service = _build_drive_service(creds)
    query = (
        "trashed = false and ("
        "mimeType = 'application/vnd.google-apps.document' or "
        "mimeType = 'application/pdf'"
        ")"
    )
    resp = (
        service.files()
        .list(
            q=query,
            pageSize=page_size,
            fields="files(id, name, mimeType, modifiedTime, webViewLink)",
        )
        .execute()
    )
    return resp.get("files", [])


def _download_bytes(service, file_id: str) -> bytes:
    request = service.files().get_media(fileId=file_id)
    buf = io.BytesIO()
    downloader = MediaIoBaseDownload(buf, request)
    done = False
    while not done:
        _, done = downloader.next_chunk()
    return buf.getvalue()


def _export_doc_text(service, file_id: str) -> str:
    request = service.files().export_media(fileId=file_id, mimeType="text/plain")
    buf = io.BytesIO()
    downloader = MediaIoBaseDownload(buf, request)
    done = False
    while not done:
        _, done = downloader.next_chunk()
    return buf.getvalue().decode("utf-8", errors="replace").strip()


def fetch_drive_file_text(creds: Credentials, file_meta: dict[str, Any]) -> str:
    """Return normalized text for a Google Doc or PDF file metadata dict."""
    service = _build_drive_service(creds)
    file_id = file_meta["id"]
    mime_type = file_meta.get("mimeType", "")

    if mime_type == "application/vnd.google-apps.document":
        return _export_doc_text(service, file_id)
    if mime_type == "application/pdf":
        raw_bytes = _download_bytes(service, file_id)
        return extract_text_from_pdf(raw_bytes)
    raise ValueError(f"Unsupported Drive mimeType: {mime_type}")