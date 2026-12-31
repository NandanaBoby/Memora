from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
<<<<<<< HEAD
from app.routers import search, ask, sources
=======
from app.routers import search,timeline,upload
>>>>>>> a1f43ae (Add PDF ingestion, Drive service, and timeline endpoint)

app = FastAPI(title="Memora AI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(search.router)
<<<<<<< HEAD
app.include_router(ask.router)   
app.include_router(sources.router)        
=======
app.include_router(upload.router)
app.include_router(timeline.router)
>>>>>>> a1f43ae (Add PDF ingestion, Drive service, and timeline endpoint)

@app.get("/health")
def health_check():
    return {"status": "ok"}