from pydantic import BaseModel, Field
from typing import List, Literal, Optional

class RecommendationItem(BaseModel):
    value: str = Field(description="The actual recommendation value (e.g., 'BCVA')")
    recommendation_type: str = Field(description="Category of the recommendation")
    frequency: int = Field(default=0, description="How often used across protocols")
    protocol_count: int = Field(default=0, description="Number of supporting protocols")
    study_count: int = Field(default=0, description="Number of supporting studies")
    similarity_score: float = Field(default=0.0, description="Disease similarity score")
    recommendation_score: float = Field(default=0.0, description="Final weighted score")
    source_disease: str = Field(description="The disease this recommendation originated from")
    evidence_type: Literal["exact_disease", "cousin_disease"] = Field(description="Type of evidence match")
    supporting_protocols: List[str] = Field(default_factory=list, description="List of protocol IDs")
    supporting_studies: List[str] = Field(default_factory=list, description="List of study IDs")

class RecommendationResponse(BaseModel):
    section: str = Field(description="The protocol section being edited")
    subsection: str = Field(description="The subsection being edited")
    recommendations: List[RecommendationItem] = Field(default_factory=list, description="Ranked list of recommendations")
