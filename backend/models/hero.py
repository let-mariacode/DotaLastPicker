from typing import Dict, Optional, Union

from pydantic import BaseModel


class Hero(BaseModel):
    id: int
    name: str
    localized_name: str

    position_stats: Optional[Dict[int, Dict[str, Union[int, float, None]]]] = None

    pub_pick: Optional[int] = None
    pub_win: Optional[int] = None

    def get_position_pick(self, position: int) -> int:
        if self.position_stats and position in self.position_stats:
            return self.position_stats[position].get("pick", 0)
        return 0

    def get_position_win(self, position: int) -> int:
        if self.position_stats and position in self.position_stats:
            return self.position_stats[position].get("win", 0)
        return 0
