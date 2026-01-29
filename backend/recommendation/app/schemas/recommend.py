from pydantic import BaseModel
from typing import List

class PersonalItemRequest(BaseModel):
    recent_board_ids: List[int]
    auction_recent_ids: List[int]
    auction_like_ids: List[int]
    limit: int = 20
    
class RecommendListResponse(BaseModel):
    recommendIds: List[int]