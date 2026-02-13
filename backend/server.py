from fastapi import FastAPI, APIRouter, HTTPException, Depends, BackgroundTasks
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
import asyncio

from services.solana_service import solana_service
from services.pumpfun_service import pumpfun_service
from models.position import Position, PositionCreate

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

class SniperBot(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    bot_name: str
    status: str = "inactive"  # inactive, active, paused
    wallet_address: str
    buy_amount_sol: float = 0.1
    slippage_bps: int = 100
    auto_buy: bool = True
    min_liquidity: float = 0.0
    max_market_cap: float = 0.0
    sell_target_multiplier: float = 2.0  # 2x, 3x, 5x, 10x etc
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    total_snipes: int = 0
    successful_snipes: int = 0

class SniperBotCreate(BaseModel):
    user_id: str
    bot_name: str
    wallet_address: str
    buy_amount_sol: float = 0.1
    slippage_bps: int = 100
    auto_buy: bool = True
    min_liquidity: Optional[float] = 0.0
    max_market_cap: Optional[float] = 0.0
    sell_target_multiplier: Optional[float] = 2.0

class Transaction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    bot_id: str
    wallet_address: str
    transaction_signature: str
    token_address: str
    amount_sol: float
    status: str = "pending"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SwapRequest(BaseModel):
    user_pubkey: str
    token_address: str
    amount_sol: float
    slippage_bps: int = 100

class SwapExecute(BaseModel):
    signed_transaction: str
    bot_id: Optional[str] = None
    token_address: str
    amount_sol: float

# Routes
@api_router.get("/")
async def root():
    return {"message": "Solana Bot Platform API", "version": "1.0.0"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now(timezone.utc).isoformat()}

# Pump.fun Token Discovery
@api_router.get("/pumpfun/new-tokens")
async def get_new_pumpfun_tokens(limit: int = 10):
    """Get recently launched tokens on Pump.fun"""
    tokens = await pumpfun_service.get_new_tokens(limit=limit)
    return {"tokens": tokens, "count": len(tokens)}

# Wallet Routes
@api_router.post("/wallets", response_model=Wallet)
async def create_wallet(wallet_data: WalletCreate):
    existing = await db.wallets.find_one({
        "user_id": wallet_data.user_id,
        "wallet_address": wallet_data.wallet_address
    })
    
    if existing:
        raise HTTPException(status_code=409, detail="Wallet already connected")
    
    # Get real balance
    balance = await solana_service.get_balance(wallet_data.wallet_address)
    
    wallet_dict = wallet_data.model_dump()
    wallet_dict['balance_sol'] = balance
    wallet_obj = Wallet(**wallet_dict)
    doc = wallet_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.wallets.insert_one(doc)
    return wallet_obj

@api_router.get("/wallets/{user_id}", response_model=List[Wallet])
async def get_user_wallets(user_id: str):
    wallets = await db.wallets.find({"user_id": user_id}, {"_id": 0}).to_list(100)
    
    # Update balances
    for wallet in wallets:
        wallet['balance_sol'] = await solana_service.get_balance(wallet['wallet_address'])
        if isinstance(wallet['created_at'], str):
            wallet['created_at'] = datetime.fromisoformat(wallet['created_at'])
    
    return wallets

@api_router.delete("/wallets/{wallet_id}")
async def delete_wallet(wallet_id: str):
    result = await db.wallets.delete_one({"id": wallet_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Wallet not found")
    return {"message": "Wallet deleted successfully"}

# Sniper Bot Routes
@api_router.post("/sniper-bots", response_model=SniperBot)
async def create_sniper_bot(bot_data: SniperBotCreate):
    bot_obj = SniperBot(**bot_data.model_dump())
    doc = bot_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.sniper_bots.insert_one(doc)
    return bot_obj

@api_router.get("/sniper-bots/{user_id}", response_model=List[SniperBot])
async def get_user_sniper_bots(user_id: str):
    bots = await db.sniper_bots.find({"user_id": user_id}, {"_id": 0}).to_list(100)
    for bot in bots:
        if isinstance(bot['created_at'], str):
            bot['created_at'] = datetime.fromisoformat(bot['created_at'])
    return bots

@api_router.patch("/sniper-bots/{bot_id}/status")
async def update_sniper_bot_status(bot_id: str, status: str, background_tasks: BackgroundTasks):
    if status not in ["active", "inactive", "paused"]:
        raise HTTPException(status_code=400, detail="Invalid status")
    
    result = await db.sniper_bots.update_one(
        {"id": bot_id},
        {"$set": {"status": status}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Bot not found")
    
    # Start monitoring if activated
    if status == "active":
        bot = await db.sniper_bots.find_one({"id": bot_id}, {"_id": 0})
        if bot and bot.get('auto_buy'):
            background_tasks.add_task(start_bot_monitoring, bot_id)
    
    return {"message": "Bot status updated", "status": status}

@api_router.delete("/sniper-bots/{bot_id}")
async def delete_sniper_bot(bot_id: str):
    result = await db.sniper_bots.delete_one({"id": bot_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Bot not found")
    return {"message": "Bot deleted successfully"}

# Swap/Trading Routes
@api_router.post("/swap/quote")
async def get_swap_quote(swap_request: SwapRequest):
    """Get swap quote for buying a token with SOL"""
    SOL_MINT = "So11111111111111111111111111111111111111112"
    amount_lamports = int(swap_request.amount_sol * 1_000_000_000)
    
    quote = await solana_service.get_swap_quote(
        input_mint=SOL_MINT,
        output_mint=swap_request.token_address,
        amount_lamports=amount_lamports,
        slippage_bps=swap_request.slippage_bps
    )
    
    if not quote:
        raise HTTPException(status_code=400, detail="Failed to get swap quote")
    
    return quote

@api_router.post("/swap/build")
async def build_swap_transaction(swap_request: SwapRequest):
    """Build unsigned swap transaction"""
    SOL_MINT = "So11111111111111111111111111111111111111112"
    amount_lamports = int(swap_request.amount_sol * 1_000_000_000)
    
    # Get quote
    quote = await solana_service.get_swap_quote(
        input_mint=SOL_MINT,
        output_mint=swap_request.token_address,
        amount_lamports=amount_lamports,
        slippage_bps=swap_request.slippage_bps
    )
    
    if not quote:
        raise HTTPException(status_code=400, detail="Failed to get swap quote")
    
    # Build transaction
    swap_transaction = await solana_service.build_swap_transaction(
        user_pubkey=swap_request.user_pubkey,
        quote_response=quote
    )
    
    if not swap_transaction:
        raise HTTPException(status_code=400, detail="Failed to build transaction")
    
    return {
        "transaction": swap_transaction,
        "quote": quote
    }

@api_router.post("/swap/execute")
async def execute_swap(swap_data: SwapExecute):
    """Execute a signed swap transaction"""
    # Send transaction
    result = await solana_service.send_transaction(swap_data.signed_transaction)
    
    if not result['success']:
        raise HTTPException(status_code=400, detail=result.get('error', 'Transaction failed'))
    
    # Store transaction record
    tx_record = {
        "id": str(uuid.uuid4()),
        "user_id": "system",  # Will be updated with actual user
        "bot_id": swap_data.bot_id or "manual",
        "wallet_address": "unknown",
        "transaction_signature": result['signature'],
        "token_address": swap_data.token_address,
        "amount_sol": swap_data.amount_sol,
        "status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.transactions.insert_one(tx_record)
    
    return {
        "success": True,
        "signature": result['signature'],
        "message": "Transaction sent successfully"
    }

# Transaction Routes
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
    bots = await db.sniper_bots.find({"user_id": user_id}, {"_id": 0}).to_list(100)
    transactions = await db.transactions.find({"user_id": user_id}, {"_id": 0}).to_list(1000)
    
    total_volume = sum(tx.get('amount_sol', 0) for tx in transactions)
    total_trades = len(transactions)
    active_bots = sum(1 for bot in bots if bot.get('status') == 'active')
    successful_snipes = sum(bot.get('successful_snipes', 0) for bot in bots)
    
    return {
        "total_bots": len(bots),
        "active_bots": active_bots,
        "total_trades": total_trades,
        "total_volume_sol": total_volume,
        "avg_trade_size": total_volume / total_trades if total_trades > 0 else 0,
        "successful_snipes": successful_snipes
    }

# Position Routes
@api_router.post("/positions", response_model=Position)
async def create_position(position_data: PositionCreate):
    position_obj = Position(**position_data.model_dump())
    doc = position_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    if doc.get('sold_at'):
        doc['sold_at'] = doc['sold_at'].isoformat()
    
    await db.positions.insert_one(doc)
    return position_obj

@api_router.get("/positions/{user_id}", response_model=List[Position])
async def get_user_positions(user_id: str, status: Optional[str] = None):
    query = {"user_id": user_id}
    if status:
        query["status"] = status
    
    positions = await db.positions.find(query, {"_id": 0}).sort("created_at", -1).to_list(100)
    
    # Update current prices and P&L
    for pos in positions:
        if isinstance(pos['created_at'], str):
            pos['created_at'] = datetime.fromisoformat(pos['created_at'])
        if pos.get('sold_at') and isinstance(pos['sold_at'], str):
            pos['sold_at'] = datetime.fromisoformat(pos['sold_at'])
        
        if pos['status'] == 'holding':
            # Get current price and market cap
            current_price = await solana_service.get_token_price(pos['token_address'])
            market_cap = await solana_service.get_token_market_cap(pos['token_address'])
            pos['current_price_sol'] = current_price
            pos['market_cap_usd'] = market_cap
            
            # Calculate P&L
            if pos['tokens_received'] > 0:
                current_value = pos['tokens_received'] * current_price
                pos['profit_loss_sol'] = current_value - pos['buy_amount_sol']
                pos['profit_loss_percent'] = (current_value / pos['buy_amount_sol'] - 1) * 100
    
    return positions

@api_router.patch("/positions/{position_id}/sell")
async def mark_position_sold(position_id: str, sell_transaction: str):
    result = await db.positions.update_one(
        {"id": position_id},
        {
            "$set": {
                "status": "sold",
                "sell_transaction": sell_transaction,
                "sold_at": datetime.now(timezone.utc).isoformat()
            }
        }
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Position not found")
    
    return {"message": "Position marked as sold"}

# Background task for bot monitoring
async def start_bot_monitoring(bot_id: str):
    """Monitor and execute snipes for an active bot"""
    bot = await db.sniper_bots.find_one({"id": bot_id}, {"_id": 0})
    if not bot:
        return
    
    logger.info(f"Starting monitoring for bot {bot_id}")
    
    async def on_new_token(token):
        if bot.get('status') != 'active':
            return
        
        logger.info(f"Bot {bot_id} detected new token: {token['token_address']}")
        
        # Auto-buy logic here
        if bot.get('auto_buy'):
            try:
                # Build and execute swap
                # This would need user's signature in production
                logger.info(f"Auto-buying token {token['token_address']} for bot {bot_id}")
                
                # Update bot stats
                await db.sniper_bots.update_one(
                    {"id": bot_id},
                    {"$inc": {"total_snipes": 1}}
                )
            except Exception as e:
                logger.error(f"Auto-buy failed: {e}")
    
    # Start monitoring
    await pumpfun_service.monitor_new_tokens(on_new_token, interval=5)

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
