from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import search, ask, sources, timeline, upload

app = FastAPI(title="Memora AI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(search.router)
app.include_router(ask.router)
app.include_router(sources.router)
app.include_router(upload.router)
app.include_router(timeline.router)

@app.get("/health")
def health_check():
    return {"status": "ok"}