from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .core.database import engine, Base
from .models import user, file
from .routes import auth, files, analytics  # Ajouter analytics

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="SaaS Dashboard API",
    description="API for SaaS Analytics Dashboard",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(files.router)
app.include_router(analytics.router)  # Ajouter cette ligne

@app.get("/")
def root():
    return {"message": "SaaS Dashboard API is running"}