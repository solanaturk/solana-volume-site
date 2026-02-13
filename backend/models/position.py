from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from datetime import datetime, timezone
import uuid

class Position(BaseModel):
    """Active token position from sniper bot"""
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    bot_id: str
    token_address: str
    token_symbol: Optional[str] = "UNKNOWN"
    buy_transaction: str
    sell_transaction: Optional[str] = None
    buy_amount_sol: float
    buy_price_sol: float
    current_price_sol: float = 0.0
    market_cap_usd: float = 0.0
    tokens_received: float = 0.0
    target_multiplier: float = 2.0
    status: str = "holding"  # holding, sold, failed
    profit_loss_sol: float = 0.0
    profit_loss_percent: float = 0.0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    sold_at: Optional[datetime] = None

class PositionCreate(BaseModel):
    user_id: str
    bot_id: str
    token_address: str
    token_symbol: Optional[str] = "UNKNOWN"
    buy_transaction: str
    buy_amount_sol: float
    buy_price_sol: float
    tokens_received: float
    target_multiplier: float
