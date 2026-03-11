from typing import Optional

from pydantic import BaseModel, Field


class YouTubeVideo(BaseModel):
    video_id: str = Field(..., description="YouTube video ID")
    title: str = Field(..., description="Video title")
    link: str = Field(..., description="Full URL to the video")
    thumbnail_url: Optional[str] = Field(None, description="Thumbnail image URL")
    published_at: Optional[str] = Field(None, description="ISO 8601 publish date")
    view_count: Optional[int] = Field(None, description="Number of views")


class YouTubeVideosResponse(BaseModel):
    videos: list[YouTubeVideo] = Field(default_factory=list, description="List of videos")
