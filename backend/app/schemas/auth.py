from pydantic import BaseModel, Field, field_validator
from typing import Optional


class LoginRequest(BaseModel):
    username: str = Field(min_length=1)
    password: str = Field(min_length=1)

    @field_validator("username", "password", mode="before")
    @classmethod
    def strip_whitespace(cls, v):
        if v is None:
            return ""
        return str(v).strip()

class LoginResponse(BaseModel):
    status: str
    message: str
    user: Optional[dict] = None
