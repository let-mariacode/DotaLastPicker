import asyncio
import urllib.parse
from typing import List, Dict, Callable, Any, Optional

import httpx

from config import (
    OPENDOTA_BASE_URL,
    OPENDOTA_MAX_CONCURRENT_REQUESTS,
    OPENDOTA_MAX_RETRIES,
    OPENDOTA_RECENT_MATCHES_LIMIT,
    OPENDOTA_REQUEST_DELAY,
    OPENDOTA_RETRY_DELAY_BASE,
)
from constants import DEFAULT_POSITION_THRESHOLDS
from models.hero import Hero


class OpenDotaService:
    def __init__(self) -> None:
        self.base_url = OPENDOTA_BASE_URL
        self._semaphore = asyncio.Semaphore(OPENDOTA_MAX_CONCURRENT_REQUESTS)
        self._matchups_cache: Dict[int, List[Dict]] = {}
        self._position_thresholds: Optional[Dict[str, float]] = None

    async def _rate_limit_delay(self) -> None:
        await asyncio.sleep(OPENDOTA_REQUEST_DELAY)

    async def _execute_with_retry(
        self,
        request_func: Callable[[httpx.AsyncClient], Any],
        timeout: float = 30.0,
        default_return: Any = None,
        error_context: str = "",
    ) -> Any:
        async with self._semaphore:
            await self._rate_limit_delay()

            for attempt in range(OPENDOTA_MAX_RETRIES):
                try:
                    async with httpx.AsyncClient(timeout=timeout) as client:
                        response = await request_func(client)

                        if response.status_code == 429:
                            if attempt < OPENDOTA_MAX_RETRIES - 1:
                                delay = OPENDOTA_RETRY_DELAY_BASE * (2 ** attempt)
                                if error_context:
                                    print(
                                        f"Rate limit hit for {error_context}, "
                                        f"retrying in {delay}s (attempt {attempt + 1}/{OPENDOTA_MAX_RETRIES})"
                                    )
                                await asyncio.sleep(delay)
                                continue
                            if error_context:
                                print(
                                    f"Rate limit exceeded for {error_context} after {OPENDOTA_MAX_RETRIES} attempts"
                                )
                            return default_return

                        response.raise_for_status()
                        return response.json()

                except httpx.HTTPStatusError as e:
                    if e.response.status_code == 429:
                        if attempt < OPENDOTA_MAX_RETRIES - 1:
                            delay = OPENDOTA_RETRY_DELAY_BASE * (2 ** attempt)
                            await asyncio.sleep(delay)
                            continue
                        return default_return
                    if error_context:
                        print(f"HTTP error {error_context}: {e}")
                    return default_return
                except Exception as e:
                    if error_context:
                        print(f"Error {error_context}: {e}")
                    if attempt == OPENDOTA_MAX_RETRIES - 1:
                        return default_return

            return default_return

    async def get_all_heroes(self) -> List[Hero]:
        async def make_request(client: httpx.AsyncClient) -> httpx.Response:
            return await client.get(f"{self.base_url}/heroStats")

        data = await self._execute_with_retry(
            make_request,
            timeout=30.0,
            default_return=None,
            error_context="fetching heroStats",
        )

        if not data:
            return []

        try:
            heroes_by_id: Dict[int, Hero] = {}
            for item in data:
                hero_id = item.get("id")
                if hero_id is None:
                    continue
                hero = Hero(
                    id=hero_id,
                    name=item["name"],
                    localized_name=item["localized_name"],
                    pub_pick=item.get("pub_pick"),
                    pub_win=item.get("pub_win"),
                )
                heroes_by_id[hero_id] = hero

            heroes = list(heroes_by_id.values())
            await self._load_position_stats(heroes)
            return heroes
        except Exception as e:
            print(f"Error processing heroes data: {e}")
            return []

    async def _fetch_position_thresholds(self) -> Optional[Dict[str, float]]:
        sql = (
            "SELECT "
            "percentile_cont(0.8) WITHIN GROUP (ORDER BY COALESCE(pm.gold_per_min, 0)) as core_gpm_min, "
            "percentile_cont(0.6) WITHIN GROUP (ORDER BY COALESCE(pm.gold_per_min, 0)) as support_gpm_max, "
            "percentile_cont(0.3) WITHIN GROUP (ORDER BY COALESCE(pm.sen_placed, 0)) as core_sen_max, "
            "percentile_cont(0.75) WITHIN GROUP (ORDER BY COALESCE(pm.sen_placed, 0)) as support_sen_min, "
            "percentile_cont(0.5) WITHIN GROUP (ORDER BY COALESCE(pm.last_hits, 0)) as core_last_hits_min, "
            "percentile_cont(0.5) WITHIN GROUP (ORDER BY COALESCE(pm.last_hits, 0)) as support_last_hits_max "
            "FROM player_matches pm "
            "WHERE pm.match_id IN (SELECT match_id FROM matches ORDER BY match_id DESC LIMIT " + str(OPENDOTA_RECENT_MATCHES_LIMIT) + ")"
        )

        async def make_request(client: httpx.AsyncClient) -> httpx.Response:
            encoded = urllib.parse.quote(sql)
            return await client.get(f"{self.base_url}/explorer?sql={encoded}")

        data = await self._execute_with_retry(
            make_request,
            timeout=60.0,
            default_return=None,
            error_context="fetching position thresholds (percentiles)",
        )
        if not data or "rows" not in data or not data["rows"]:
            return None
        row = data["rows"][0]
        out = {}
        for key in (
            "core_gpm_min", "support_gpm_max", "core_sen_max", "support_sen_min",
            "core_last_hits_min", "support_last_hits_max"
        ):
            val = row.get(key)
            try:
                out[key] = round(float(val), 0) if val is not None else None
            except (TypeError, ValueError):
                out[key] = None
        if any(v is None for v in out.values()):
            return None
        return out

    async def _load_position_stats(self, heroes: List[Hero]) -> None:
        thresholds = await self._fetch_position_thresholds() or {}
        self._position_thresholds = {
            key: float(thresholds.get(key, default))
            for key, default in DEFAULT_POSITION_THRESHOLDS.items()
        }

        sql_query = (
            "SELECT "
            "pm.hero_id, "
            "CASE "
            "  WHEN (COALESCE(pm.gold_per_min, 0) >= {core_gpm} AND COALESCE(pm.sen_placed, 0) <= {core_sen} AND COALESCE(pm.last_hits, 0) >= {core_lh}) THEN "
            "    CASE pm.lane_role WHEN 1 THEN 1 WHEN 2 THEN 2 WHEN 3 THEN 3 END "
            "  WHEN (COALESCE(pm.gold_per_min, 0) <= {support_gpm} AND COALESCE(pm.sen_placed, 0) >= {support_sen} AND COALESCE(pm.last_hits, 0) <= {support_lh}) THEN "
            "    CASE pm.lane_role WHEN 1 THEN 5 WHEN 3 THEN 4 END "
            "END AS position, "
            "COUNT(DISTINCT pm.match_id) as pick, "
            "SUM(CASE WHEN m.radiant_win = (pm.player_slot < 128) THEN 1 ELSE 0 END) as win "
            "FROM player_matches pm "
            "JOIN matches m ON pm.match_id = m.match_id "
            "GROUP BY pm.hero_id, position "
            "HAVING COUNT(DISTINCT pm.match_id) > 0"
        ).format(
            core_gpm=self._position_thresholds["core_gpm_min"],
            core_sen=self._position_thresholds["core_sen_max"],
            support_gpm=self._position_thresholds["support_gpm_max"],
            support_sen=self._position_thresholds["support_sen_min"],
            core_lh=self._position_thresholds["core_last_hits_min"],
            support_lh=self._position_thresholds["support_last_hits_max"],
        )

        async def make_request(client: httpx.AsyncClient) -> httpx.Response:
            encoded_query = urllib.parse.quote(sql_query)
            url = f"{self.base_url}/explorer?sql={encoded_query}"
            return await client.get(url)

        data = await self._execute_with_retry(
            make_request,
            timeout=60.0,
            default_return=None,
            error_context="loading position stats",
        )

        if data and "rows" in data:
            position_stats_dict: Dict[int, Dict[int, Dict[str, Any]]] = {}
            for row in data["rows"]:
                hero_id = row.get("hero_id")
                position = row.get("position")
                pick = row.get("pick", 0)
                win = row.get("win", 0)
                if hero_id is not None and position is not None:
                    if hero_id not in position_stats_dict:
                        position_stats_dict[hero_id] = {}
                    position_stats_dict[hero_id][position] = {"pick": pick, "win": win}

            for hero in heroes:
                if hero.id in position_stats_dict:
                    hero.position_stats = position_stats_dict[hero.id]
                else:
                    hero.position_stats = {}
        else:
            for hero in heroes:
                if hero.position_stats is None:
                    hero.position_stats = {}

    def get_position_thresholds(self) -> Optional[Dict[str, float]]:
        return self._position_thresholds

    async def get_hero_matchups(self, hero_id: int) -> List[Dict]:
        if hero_id in self._matchups_cache:
            return self._matchups_cache[hero_id]

        async def make_request(client: httpx.AsyncClient) -> httpx.Response:
            return await client.get(f"{self.base_url}/heroes/{hero_id}/matchups")

        matchups = await self._execute_with_retry(
            make_request,
            timeout=30.0,
            default_return=[],
            error_context=f"fetching matchups for hero {hero_id}",
        )

        if matchups:
            self._matchups_cache[hero_id] = matchups

        return matchups

    async def get_matchups_batch(
        self, hero_ids: List[int]
    ) -> Dict[int, List[Dict]]:
        if not hero_ids:
            return {}

        tasks = [self.get_hero_matchups(hid) for hid in hero_ids]
        results = await asyncio.gather(*tasks, return_exceptions=True)

        out: Dict[int, List[Dict]] = {}
        for hid, result in zip(hero_ids, results):
            if isinstance(result, Exception):
                out[hid] = []
            else:
                out[hid] = result or []
        return out

    async def get_ally_synergy_with_all_heroes(
        self, ally_hero_id: int
    ) -> Dict[int, Dict]:
        sql_query = (
            "SELECT "
            "pm2.hero_id, "
            "COUNT(DISTINCT pm1.match_id) as games, "
            "SUM(CASE WHEN m.radiant_win = (pm1.player_slot < 128) THEN 1 ELSE 0 END) as wins "
            "FROM player_matches pm1 "
            "JOIN player_matches pm2 ON pm1.match_id = pm2.match_id "
            "JOIN matches m ON pm1.match_id = m.match_id "
            "WHERE pm1.hero_id = " + str(ally_hero_id) + " "
            "AND pm2.hero_id != " + str(ally_hero_id) + " "
            "AND (pm1.player_slot < 128) = (pm2.player_slot < 128) "
            "GROUP BY pm2.hero_id "
            "HAVING COUNT(DISTINCT pm1.match_id) > 0"
        )

        async def make_request(client: httpx.AsyncClient) -> httpx.Response:
            encoded_query = urllib.parse.quote(sql_query)
            url = f"{self.base_url}/explorer?sql={encoded_query}"
            return await client.get(url)

        data = await self._execute_with_retry(
            make_request,
            timeout=60.0,
            default_return=None,
            error_context=f"synergy for ally hero {ally_hero_id}",
        )

        if not data or "rows" not in data:
            return {}

        return {
            row["hero_id"]: {"games": row.get("games", 0), "wins": row.get("wins", 0)}
            for row in data["rows"]
            if row.get("hero_id") is not None
        }


opendota_service = OpenDotaService()
