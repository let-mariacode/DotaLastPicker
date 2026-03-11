from typing import List
from pydantic import BaseModel, Field


class ScoreDetails(BaseModel):
    counter: float = Field(..., description="Counter score (0-1)")
    synergy: float = Field(..., description="Synergy score (0-1)")
    meta: float = Field(..., description="Meta score (0-1)")
    position_performance: float = Field(..., description="Position performance score (0-1)")


class HeroRecommendation(BaseModel):
    hero_id: int = Field(..., description="Hero ID")
    hero_name: str = Field(..., description="Hero name")
    localized_name: str = Field(..., description="Localized name")
    score: float = Field(..., description="Total score (0-1)")
    details: ScoreDetails = Field(..., description="Score details")


class RecommendationRequest(BaseModel):
    enemy_hero_ids: List[int] = Field(
        default_factory=list,
        description="List of enemy hero IDs"
    )
    ally_hero_ids: List[int] = Field(
        default_factory=list,
        description="List of ally hero IDs"
    )
    position: int = Field(..., ge=1, le=5, description="Position (1-5)")
    limit: int = Field(default=5, ge=1, le=20, description="Number of recommendations")


class RecommendationResponse(BaseModel):
    recommendations: List[HeroRecommendation] = Field(..., description="List of recommendations")
