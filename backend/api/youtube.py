from typing import Optional

from fastapi import APIRouter, HTTPException, Query

from config import YOUTUBE_API_KEY, YOUTUBE_DEFAULT_CHANNEL_HANDLE
from models.youtube import YouTubeVideosResponse
from services.youtube_service import search_channel_videos

router = APIRouter()


@router.get("/youtube/videos", response_model=YouTubeVideosResponse)
async def get_channel_videos(
    q: Optional[str] = Query(None, description="Search query (optional)"),
    max_results: int = Query(
        default=6,
        ge=1,
        le=50,
        description="Max number of videos to return",
    ),
    channel: str = Query(
        default=YOUTUBE_DEFAULT_CHANNEL_HANDLE,
        description="YouTube channel handle (e.g. ProGameplayDota2)",
    ),
    role: Optional[str] = Query(
        None,
        description="Filter by role: only videos with carry/mid/offlane/support in title",
    ),
):
    if not YOUTUBE_API_KEY:
        raise HTTPException(
            status_code=503,
            detail="YouTube API is not configured (missing YOUTUBE_API_KEY)",
        )
    try:
        videos = await search_channel_videos(
            channel_handle=channel,
            query=q,
            max_results=max_results,
            role=role,
        )
        return YouTubeVideosResponse(videos=videos)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
