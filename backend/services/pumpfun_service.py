import aiohttp
import asyncio
from typing import List, Dict, Optional
from datetime import datetime, timezone
import logging

logger = logging.getLogger(__name__)

class PumpFunService:
    """Service for monitoring Pump.fun new token launches"""
    
    def __init__(self):
        self.bitquery_api = "https://streaming.bitquery.io/graphql"
        self.monitoring = False
        self.new_tokens = []
        
    async def get_new_tokens(self, limit: int = 10) -> List[Dict]:
        """Fetch recently created tokens from Pump.fun"""
        query = """
        query GetNewPumpFunTokens {
          Solana {
            Instructions(
              where: {
                Instruction: {Program: {Address: {is: "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P"}}, Name: {is: "create"}}
              }
              orderBy: {descending: Block_Time}
              limit: {limit: %d}
            ) {
              Transaction {
                Signature
              }
              Block {
                Time
              }
              Instruction {
                Accounts {
                  Address
                }
              }
            }
          }
        }
        """ % limit
        
        try:
            async with aiohttp.ClientSession() as session:
                async with session.post(
                    self.bitquery_api,
                    json={"query": query},
                    headers={"Content-Type": "application/json"}
                ) as response:
                    if response.status == 200:
                        data = await response.json()
                        instructions = data.get('data', {}).get('Solana', {}).get('Instructions', [])
                        
                        tokens = []
                        for instruction in instructions:
                            token_address = instruction['Instruction']['Accounts'][0]['Address']
                            tokens.append({
                                'token_address': token_address,
                                'signature': instruction['Transaction']['Signature'],
                                'created_at': instruction['Block']['Time'],
                                'source': 'pump.fun'
                            })
                        return tokens
                    else:
                        logger.error(f"Bitquery API error: {response.status}")
                        return []
        except Exception as e:
            logger.error(f"Error fetching new tokens: {e}")
            return []
    
    async def monitor_new_tokens(self, callback, interval: int = 5):
        """Continuously monitor for new token launches"""
        self.monitoring = True
        seen_tokens = set()
        
        while self.monitoring:
            try:
                tokens = await self.get_new_tokens(limit=5)
                
                for token in tokens:
                    token_address = token['token_address']
                    if token_address not in seen_tokens:
                        seen_tokens.add(token_address)
                        await callback(token)
                        logger.info(f"New token detected: {token_address}")
                
                await asyncio.sleep(interval)
            except Exception as e:
                logger.error(f"Error in monitoring loop: {e}")
                await asyncio.sleep(interval)
    
    def stop_monitoring(self):
        """Stop token monitoring"""
        self.monitoring = False

pumpfun_service = PumpFunService()
