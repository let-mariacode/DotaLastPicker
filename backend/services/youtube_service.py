from typing import Optional

import httpx

from config import (
    YOUTUBE_API_BASE,
    YOUTUBE_API_KEY,
    YOUTUBE_DEFAULT_CHANNEL_HANDLE,
    YOUTUBE_FETCH_MULTIPLIER_WHEN_ROLE_FILTER,
)
from constants import ROLE_TITLE_KEYWORDS
from models.youtube import YouTubeVideo


def _get_api_key() -> Optional[str]:
    return YOUTUBE_API_KEY


async def _get_channel_id(handle: str, api_key: str) -> Optional[str]:
    clean_handle = handle.lstrip("@")
    async with httpx.AsyncClient(timeout=15.0) as client:
        r = await client.get(
            f"{YOUTUBE_API_BASE}/channels",
            params={
                "part": "id",
                "forHandle": clean_handle,
                "key": api_key,
            },
        )
        if r.status_code != 200:
            return None
        data = r.json()
        items = data.get("items") or []
        if not items:
            return None
        return items[0].get("id")


def _title_matches_role(title: str, role: str) -> bool:
    keywords = ROLE_TITLE_KEYWORDS.get(role.lower())
    if not keywords:
        return True
    lower = title.lower()
    return any(kw in lower for kw in keywords)


async def search_channel_videos(
    channel_handle: str = YOUTUBE_DEFAULT_CHANNEL_HANDLE,
    query: Optional[str] = None,
    max_results: int = 6,
    role: Optional[str] = None,
) -> list[YouTubeVideo]:
    api_key = _get_api_key()
    if not api_key:
        return []

    channel_id = await _get_channel_id(channel_handle, api_key)
    if not channel_id:
        return []

    request_limit = max_results
    youtube_query = (query or "").strip()
    if role and role.lower() in ROLE_TITLE_KEYWORDS:
        request_limit = min(50, max_results * YOUTUBE_FETCH_MULTIPLIER_WHEN_ROLE_FILTER)
        role_keywords = " ".join(ROLE_TITLE_KEYWORDS[role.lower()])
        youtube_query = f"{youtube_query} {role_keywords}".strip()

    params = {
        "part": "snippet",
        "channelId": channel_id,
        "type": "video",
        "key": api_key,
        "maxResults": request_limit,
        "order": "date",
    }
    if youtube_query:
        params["q"] = youtube_query

    async with httpx.AsyncClient(timeout=15.0) as client:
        r = await client.get(f"{YOUTUBE_API_BASE}/search", params=params)
        if r.status_code != 200:
            return []

        data = r.json()
        items = data.get("items") or []
        videos: list[YouTubeVideo] = []

        for item in items:
            vid = item.get("id", {})
            video_id = vid.get("videoId")
            if not video_id:
                continue
            snippet = item.get("snippet") or {}
            title = snippet.get("title") or ""
            if role and not _title_matches_role(title, role):
                continue
            thumbnails = snippet.get("thumbnails") or {}
            thumb = (
                (thumbnails.get("medium") or thumbnails.get("default") or {}).get("url")
                if isinstance(thumbnails, dict)
                else None
            )
            videos.append(
                YouTubeVideo(
                    video_id=video_id,
                    title=title,
                    link=f"https://www.youtube.com/watch?v={video_id}",
                    thumbnail_url=thumb,
                    published_at=snippet.get("publishedAt"),
                )
            )
            if len(videos) >= max_results:
                break

        if not videos:
            return videos

        video_ids = [v.video_id for v in videos]
        stats_by_id: dict[str, int] = {}
        async with httpx.AsyncClient(timeout=15.0) as client:
            r = await client.get(
                f"{YOUTUBE_API_BASE}/videos",
                params={
                    "part": "statistics",
                    "id": ",".join(video_ids),
                    "key": api_key,
                },
            )
            if r.status_code == 200:
                data = r.json()
                for item in data.get("items") or []:
                    vid = item.get("id")
                    stat = item.get("statistics") or {}
                    vc = stat.get("viewCount")
                    if vid and vc is not None:
                        try:
                            stats_by_id[vid] = int(vc)
                        except (TypeError, ValueError):
                            pass

        result = []
        for v in videos:
            view_count = stats_by_id.get(v.video_id)
            result.append(
                YouTubeVideo(
                    video_id=v.video_id,
                    title=v.title,
                    link=v.link,
                    thumbnail_url=v.thumbnail_url,
                    published_at=v.published_at,
                    view_count=view_count,
                )
            )
        return result
