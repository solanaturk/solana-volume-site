from solana.rpc.async_api import AsyncClient
from solana.rpc.commitment import Confirmed
from solders.pubkey import Pubkey
from solders.transaction import VersionedTransaction
from solders.message import MessageV0
from solders.instruction import Instruction, AccountMeta
from solders.keypair import Keypair
import base64
import os
import logging
import aiohttp
import asyncio

logger = logging.getLogger(__name__)

class SolanaService:
    def __init__(self):
        self.rpc_url = os.getenv('SOLANA_RPC_URL', 'https://api.mainnet-beta.solana.com')
        self.client = AsyncClient(self.rpc_url, commitment=Confirmed)
        self.jupiter_api = 'https://quote-api.jup.ag/v6'
    
    async def get_balance(self, wallet_address: str) -> float:
        """Get SOL balance for a wallet"""
        try:
            pubkey = Pubkey.from_string(wallet_address)
            response = await self.client.get_balance(pubkey)
            lamports = response.value
            return lamports / 1_000_000_000
        except Exception as e:
            logger.error(f"Error getting balance: {e}")
            return 0.0
    
    async def get_token_price(self, token_address: str) -> float:
        """Get current token price in SOL"""
        try:
            # Use Jupiter price API
            async with aiohttp.ClientSession() as session:
                async with session.get(
                    f'https://price.jup.ag/v4/price?ids={token_address}'
                ) as response:
                    if response.status == 200:
                        data = await response.json()
                        price = data.get('data', {}).get(token_address, {}).get('price', 0)
                        return float(price)
            return 0.0
        except Exception as e:
            logger.error(f"Error getting token price: {e}")
            return 0.0
    
    async def get_token_market_cap(self, token_address: str) -> float:
        """Get token market cap in USD"""
        try:
            # Use DexScreener API for market cap
            async with aiohttp.ClientSession() as session:
                async with session.get(
                    f'https://api.dexscreener.com/latest/dex/tokens/{token_address}'
                ) as response:
                    if response.status == 200:
                        data = await response.json()
                        pairs = data.get('pairs', [])
                        if pairs:
                            # Get the first pair (usually highest liquidity)
                            market_cap = pairs[0].get('fdv', 0)  # Fully Diluted Value
                            return float(market_cap) if market_cap else 0.0
            return 0.0
        except Exception as e:
            logger.error(f"Error getting market cap: {e}")
            return 0.0
    
    async def get_swap_quote(self, input_mint: str, output_mint: str, amount_lamports: int, slippage_bps: int = 100):
        """Get swap quote from Jupiter aggregator"""
        try:
            async with aiohttp.ClientSession() as session:
                params = {
                    'inputMint': input_mint,
                    'outputMint': output_mint,
                    'amount': amount_lamports,
                    'slippageBps': slippage_bps
                }
                
                async with session.get(f'{self.jupiter_api}/quote', params=params) as response:
                    if response.status == 200:
                        return await response.json()
                    else:
                        logger.error(f"Jupiter quote error: {response.status}")
                        return None
        except Exception as e:
            logger.error(f"Error getting swap quote: {e}")
            return None
    
    async def build_swap_transaction(self, user_pubkey: str, quote_response: dict) -> str:
        """Build swap transaction using Jupiter"""
        try:
            async with aiohttp.ClientSession() as session:
                payload = {
                    'quoteResponse': quote_response,
                    'userPublicKey': user_pubkey,
                    'wrapAndUnwrapSol': True,
                    'dynamicComputeUnitLimit': True,
                    'prioritizationFeeLamports': 'auto'
                }
                
                async with session.post(
                    f'{self.jupiter_api}/swap',
                    json=payload
                ) as response:
                    if response.status == 200:
                        data = await response.json()
                        return data.get('swapTransaction')
                    else:
                        logger.error(f"Jupiter swap error: {response.status}")
                        return None
        except Exception as e:
            logger.error(f"Error building swap transaction: {e}")
            return None
    
    async def send_transaction(self, signed_transaction: str) -> dict:
        """Send signed transaction to Solana network"""
        try:
            # Decode base64 transaction
            tx_bytes = base64.b64decode(signed_transaction)
            tx = VersionedTransaction.from_bytes(tx_bytes)
            
            # Send transaction
            response = await self.client.send_transaction(tx)
            signature = str(response.value)
            
            logger.info(f"Transaction sent: {signature}")
            return {
                'success': True,
                'signature': signature
            }
        except Exception as e:
            logger.error(f"Error sending transaction: {e}")
            return {
                'success': False,
                'error': str(e)
            }
    
    async def confirm_transaction(self, signature: str, max_retries: int = 30) -> bool:
        """Wait for transaction confirmation"""
        try:
            for _ in range(max_retries):
                response = await self.client.get_signature_statuses([signature])
                status = response.value[0]
                
                if status is not None:
                    if status.confirmation_status in ['confirmed', 'finalized']:
                        return True
                    if status.err:
                        logger.error(f"Transaction failed: {status.err}")
                        return False
                
                await asyncio.sleep(1)
            
            return False
        except Exception as e:
            logger.error(f"Error confirming transaction: {e}")
            return False

solana_service = SolanaService()
