from pydantic import BaseModel
from typing import List

class PersonalItemRequest(BaseModel):
    recentBoardIds: List[int]     
    auctionRecentIds: List[int]   
    auctionLikeIds: List[int]     
    excludeBoardIds: List[int]
    excludeAuctionIds: List[int]
    count: int = 100

class RecommendItemResponse(BaseModel):
    id: int
    type: str

class RecommendListResponse(BaseModel):
    recommendItemList: List[RecommendItemResponse]