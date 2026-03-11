from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api import recommendations, youtube, macro_puzzle

app = FastAPI(
    title="Dota Last Picker API",
    description="API for hero recommendations in Dota 2",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(recommendations.router, prefix="/api", tags=["recommendations"])
app.include_router(youtube.router, prefix="/api", tags=["youtube"])
app.include_router(macro_puzzle.router, prefix="/api", tags=["macro-puzzle"])


@app.get("/")
async def root():
    return {
        "message": "Dota Last Picker API",
        "version": "1.0.0",
        "docs": "/docs"
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy"}
