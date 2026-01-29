from pydantic import BaseModel, Field
from typing import Optional
from enum import Enum

class ItemType(str, Enum):
    AUCTION = "AUCTION"
    BOARD = "BOARD"

class SubType(str, Enum):
    BUY = "BUY"
    BYE = "BYE"
    NONE = "NONE"

class ItemCreate(BaseModel):
    item_id: int = Field(..., alias="id")
    type: ItemType
    sub_type: SubType = Field(default=SubType.NONE)
    title: str
    content: str
    category_name: str
    author_id: Optional[int] = None

    class Config:
        populate_by_name = True