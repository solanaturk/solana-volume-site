#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime
import uuid

class SolanaBotAPITester:
    def __init__(self, base_url="https://solbot-platform.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_user_id = f"test-user-{uuid.uuid4().hex[:8]}"
        self.created_resources = {
            'wallets': [],
            'bots': [],
            'transactions': []
        }

    def log_test(self, name, success, details=""):
        """Log test results"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED {details}")
        else:
            print(f"❌ {name} - FAILED {details}")
        return success

    def test_health_endpoint(self):
        """Test health check endpoint"""
        try:
            response = requests.get(f"{self.api_url}/health", timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", Response: {data}"
            return self.log_test("Health Check", success, details)
        except Exception as e:
            return self.log_test("Health Check", False, f"Error: {str(e)}")

    def test_root_endpoint(self):
        """Test root API endpoint"""
        try:
            response = requests.get(f"{self.api_url}/", timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", Message: {data.get('message', 'N/A')}"
            return self.log_test("Root Endpoint", success, details)
        except Exception as e:
            return self.log_test("Root Endpoint", False, f"Error: {str(e)}")

    def test_create_wallet(self):
        """Test wallet creation"""
        try:
            wallet_data = {
                "user_id": self.test_user_id,
                "wallet_address": f"phantom{uuid.uuid4().hex[:20]}",
                "wallet_name": "Test Phantom Wallet"
            }
            
            response = requests.post(
                f"{self.api_url}/wallets",
                json=wallet_data,
                timeout=10
            )
            
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            
            if success:
                data = response.json()
                self.created_resources['wallets'].append(data['id'])
                details += f", Wallet ID: {data['id']}"
            else:
                details += f", Error: {response.text}"
                
            return self.log_test("Create Wallet", success, details)
        except Exception as e:
            return self.log_test("Create Wallet", False, f"Error: {str(e)}")

    def test_get_wallets(self):
        """Test getting user wallets"""
        try:
            response = requests.get(
                f"{self.api_url}/wallets/{self.test_user_id}",
                timeout=10
            )
            
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            
            if success:
                data = response.json()
                details += f", Wallets count: {len(data)}"
            else:
                details += f", Error: {response.text}"
                
            return self.log_test("Get Wallets", success, details)
        except Exception as e:
            return self.log_test("Get Wallets", False, f"Error: {str(e)}")

    def test_create_bot(self):
        """Test bot creation"""
        try:
            bot_data = {
                "user_id": self.test_user_id,
                "bot_type": "bundler",
                "bot_name": "Test Bundler Bot",
                "token_address": f"token{uuid.uuid4().hex[:20]}",
                "purchase_amount": 0.5
            }
            
            response = requests.post(
                f"{self.api_url}/bots",
                json=bot_data,
                timeout=10
            )
            
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            
            if success:
                data = response.json()
                self.created_resources['bots'].append(data['id'])
                details += f", Bot ID: {data['id']}, Type: {data['bot_type']}"
            else:
                details += f", Error: {response.text}"
                
            return self.log_test("Create Bot", success, details)
        except Exception as e:
            return self.log_test("Create Bot", False, f"Error: {str(e)}")

    def test_get_bots(self):
        """Test getting user bots"""
        try:
            response = requests.get(
                f"{self.api_url}/bots/{self.test_user_id}",
                timeout=10
            )
            
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            
            if success:
                data = response.json()
                details += f", Bots count: {len(data)}"
            else:
                details += f", Error: {response.text}"
                
            return self.log_test("Get Bots", success, details)
        except Exception as e:
            return self.log_test("Get Bots", False, f"Error: {str(e)}")

    def test_update_bot_status(self):
        """Test updating bot status"""
        if not self.created_resources['bots']:
            return self.log_test("Update Bot Status", False, "No bots created to test")
            
        try:
            bot_id = self.created_resources['bots'][0]
            response = requests.patch(
                f"{self.api_url}/bots/{bot_id}/status?status=active",
                timeout=10
            )
            
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            
            if success:
                data = response.json()
                details += f", New status: {data.get('status', 'N/A')}"
            else:
                details += f", Error: {response.text}"
                
            return self.log_test("Update Bot Status", success, details)
        except Exception as e:
            return self.log_test("Update Bot Status", False, f"Error: {str(e)}")

    def test_create_transaction(self):
        """Test transaction creation"""
        if not self.created_resources['bots']:
            return self.log_test("Create Transaction", False, "No bots created to test")
            
        try:
            tx_data = {
                "user_id": self.test_user_id,
                "bot_id": self.created_resources['bots'][0],
                "wallet_address": f"wallet{uuid.uuid4().hex[:20]}",
                "transaction_signature": f"tx{uuid.uuid4().hex}",
                "transaction_type": "buy",
                "token_address": f"token{uuid.uuid4().hex[:20]}",
                "amount_sol": 0.1
            }
            
            response = requests.post(
                f"{self.api_url}/transactions",
                json=tx_data,
                timeout=10
            )
            
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            
            if success:
                data = response.json()
                self.created_resources['transactions'].append(data['id'])
                details += f", TX ID: {data['id']}, Amount: {data['amount_sol']} SOL"
            else:
                details += f", Error: {response.text}"
                
            return self.log_test("Create Transaction", success, details)
        except Exception as e:
            return self.log_test("Create Transaction", False, f"Error: {str(e)}")

    def test_get_transactions(self):
        """Test getting user transactions"""
        try:
            response = requests.get(
                f"{self.api_url}/transactions/{self.test_user_id}",
                timeout=10
            )
            
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            
            if success:
                data = response.json()
                details += f", Transactions count: {len(data)}"
            else:
                details += f", Error: {response.text}"
                
            return self.log_test("Get Transactions", success, details)
        except Exception as e:
            return self.log_test("Get Transactions", False, f"Error: {str(e)}")

    def test_get_analytics(self):
        """Test getting user analytics"""
        try:
            response = requests.get(
                f"{self.api_url}/analytics/{self.test_user_id}",
                timeout=10
            )
            
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            
            if success:
                data = response.json()
                details += f", Total bots: {data.get('total_bots', 0)}, Total trades: {data.get('total_trades', 0)}"
            else:
                details += f", Error: {response.text}"
                
            return self.log_test("Get Analytics", success, details)
        except Exception as e:
            return self.log_test("Get Analytics", False, f"Error: {str(e)}")

    def cleanup_resources(self):
        """Clean up created test resources"""
        print("\n🧹 Cleaning up test resources...")
        
        # Delete bots
        for bot_id in self.created_resources['bots']:
            try:
                requests.delete(f"{self.api_url}/bots/{bot_id}", timeout=5)
                print(f"   Deleted bot: {bot_id}")
            except:
                pass
                
        # Delete wallets
        for wallet_id in self.created_resources['wallets']:
            try:
                requests.delete(f"{self.api_url}/wallets/{wallet_id}", timeout=5)
                print(f"   Deleted wallet: {wallet_id}")
            except:
                pass

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting Solana Bot Platform API Tests")
        print(f"📍 Testing against: {self.base_url}")
        print(f"👤 Test User ID: {self.test_user_id}")
        print("=" * 60)
        
        # Basic connectivity tests
        self.test_health_endpoint()
        self.test_root_endpoint()
        
        # Wallet tests
        self.test_create_wallet()
        self.test_get_wallets()
        
        # Bot tests
        self.test_create_bot()
        self.test_get_bots()
        self.test_update_bot_status()
        
        # Transaction tests
        self.test_create_transaction()
        self.test_get_transactions()
        
        # Analytics tests
        self.test_get_analytics()
        
        # Cleanup
        self.cleanup_resources()
        
        # Results
        print("\n" + "=" * 60)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} passed")
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        print(f"📈 Success Rate: {success_rate:.1f}%")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print("⚠️  Some tests failed!")
            return 1

def main():
    tester = SolanaBotAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())