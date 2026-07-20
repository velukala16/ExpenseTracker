from pydantic import BaseModel


class CategoryIn(BaseModel):
    type: str
    name: str


class CategoryOut(CategoryIn):
    id: int

    class Config:
        from_attributes = True
