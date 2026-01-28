from fastapi import FastAPI, APIRouter, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
from datetime import datetime, timezone
from pathlib import Path
import os
import uuid
import logging

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI(title="Solana Bot Platform API")
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Models
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    username: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    subscription_tier: str = "free"

class UserCreate(BaseModel):
    email: str
    username: str
    password: str

class Wallet(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    wallet_address: str
    wallet_name: str
    is_primary: bool = False
    balance_sol: float = 0.0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class WalletCreate(BaseModel):
    user_id: str
    wallet_address: str
    wallet_name: str

class Bot(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    bot_type: str  # bundler, volume, bump, sniper
    bot_name: str
    status: str = "inactive"  # inactive, active, paused
    token_address: Optional[str] = None
    purchase_amount: Optional[float] = None
    wallet_ids: List[str] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    total_trades: int = 0
    total_volume: float = 0.0

class BotCreate(BaseModel):
    user_id: str
    bot_type: str
    bot_name: str
    token_address: Optional[str] = None
    purchase_amount: Optional[float] = None
    wallet_ids: List[str] = []

class Transaction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    bot_id: str
    wallet_address: str
    transaction_signature: str
    transaction_type: str
    token_address: str
    amount_sol: float
    status: str = "pending"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TransactionCreate(BaseModel):
    user_id: str
    bot_id: str
    wallet_address: str
    transaction_signature: str
    transaction_type: str
    token_address: str
    amount_sol: float

# Routes
@api_router.get("/")
async def root():
    return {"message": "Solana Bot Platform API", "version": "1.0.0"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now(timezone.utc).isoformat()}

# Wallet Routes
@api_router.post("/wallets", response_model=Wallet)
async def create_wallet(wallet_data: WalletCreate):
    existing = await db.wallets.find_one({
        "user_id": wallet_data.user_id,
        "wallet_address": wallet_data.wallet_address
    })
    
    if existing:
        raise HTTPException(status_code=409, detail="Wallet already connected")
    
    wallet_dict = wallet_data.model_dump()
    wallet_obj = Wallet(**wallet_dict)
    doc = wallet_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.wallets.insert_one(doc)
    return wallet_obj

@api_router.get("/wallets/{user_id}", response_model=List[Wallet])
async def get_user_wallets(user_id: str):
    wallets = await db.wallets.find({"user_id": user_id}, {"_id": 0}).to_list(100)
    for wallet in wallets:
        if isinstance(wallet['created_at'], str):
            wallet['created_at'] = datetime.fromisoformat(wallet['created_at'])
    return wallets

@api_router.delete("/wallets/{wallet_id}")
async def delete_wallet(wallet_id: str):
    result = await db.wallets.delete_one({"id": wallet_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Wallet not found")
    return {"message": "Wallet deleted successfully"}

# Bot Routes
@api_router.post("/bots", response_model=Bot)
async def create_bot(bot_data: BotCreate):
    bot_obj = Bot(**bot_data.model_dump())
    doc = bot_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.bots.insert_one(doc)
    return bot_obj

@api_router.get("/bots/{user_id}", response_model=List[Bot])
async def get_user_bots(user_id: str):
    bots = await db.bots.find({"user_id": user_id}, {"_id": 0}).to_list(100)
    for bot in bots:
        if isinstance(bot['created_at'], str):
            bot['created_at'] = datetime.fromisoformat(bot['created_at'])
    return bots

@api_router.patch("/bots/{bot_id}/status")
async def update_bot_status(bot_id: str, status: str):
    if status not in ["active", "inactive", "paused"]:
        raise HTTPException(status_code=400, detail="Invalid status")
    
    result = await db.bots.update_one(
        {"id": bot_id},
        {"$set": {"status": status}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Bot not found")
    
    return {"message": "Bot status updated", "status": status}

@api_router.delete("/bots/{bot_id}")
async def delete_bot(bot_id: str):
    result = await db.bots.delete_one({"id": bot_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Bot not found")
    return {"message": "Bot deleted successfully"}

# Transaction Routes
@api_router.post("/transactions", response_model=Transaction)
async def create_transaction(tx_data: TransactionCreate):
    tx_obj = Transaction(**tx_data.model_dump())
    doc = tx_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.transactions.insert_one(doc)
    
    # Update bot stats
    await db.bots.update_one(
        {"id": tx_data.bot_id},
        {
            "$inc": {
                "total_trades": 1,
                "total_volume": tx_data.amount_sol
            }
        }
    )
    
    return tx_obj

@api_router.get("/transactions/{user_id}", response_model=List[Transaction])
async def get_user_transactions(user_id: str, limit: int = 50):
    txs = await db.transactions.find(
        {"user_id": user_id}, 
        {"_id": 0}
    ).sort("created_at", -1).to_list(limit)
    
    for tx in txs:
        if isinstance(tx['created_at'], str):
            tx['created_at'] = datetime.fromisoformat(tx['created_at'])
    return txs

@api_router.get("/analytics/{user_id}")
async def get_user_analytics(user_id: str):
    bots = await db.bots.find({"user_id": user_id}, {"_id": 0}).to_list(100)
    transactions = await db.transactions.find({"user_id": user_id}, {"_id": 0}).to_list(1000)
    
    total_volume = sum(tx.get('amount_sol', 0) for tx in transactions)
    total_trades = len(transactions)
    active_bots = sum(1 for bot in bots if bot.get('status') == 'active')
    
    return {
        "total_bots": len(bots),
        "active_bots": active_bots,
        "total_trades": total_trades,
        "total_volume_sol": total_volume,
        "avg_trade_size": total_volume / total_trades if total_trades > 0 else 0
    }

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
