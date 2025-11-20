const express = require("express");
const { Connection, PublicKey, Keypair } = require("@solana/web3.js");

const app = express();
app.use(express.json());

// Helius RPC bağlantısı (API key senin)
const connection = new Connection("https://mainnet.helius-rpc.com/?api-key=08dd87b9-431a-4fad-a9cd-adc5a83f8f95");

// Kullanıcı listesi (örnek olarak memory’de, gerçekte DB’de tutmalısın)
let users = [];
let processedSignatures = new Set();

// Yeni kullanıcı için cüzdan oluştur
function createUserWallet(userId) {
  const newWallet = Keypair.generate();

  const user = {
    id: userId,
    wallet: newWallet.publicKey.toBase58(),
    secretKey: Buffer.from(newWallet.secretKey).toString("hex"),
    balance: 0
  };

  users.push(user);

  console.log(`👤 Kullanıcı ${userId} için yeni cüzdan oluşturuldu:`);
  console.log(`   Public Key : ${user.wallet}`);
  console.log(`   Secret Key : ${user.secretKey}`);

  return user;
}

// Kullanıcı bakiyesini artır
function creditUserBalance(userId, amountSOL) {
  const user = users.find(u => u.id === userId);
  if (user) {
    user.balance += amountSOL;
    console.log(`💳 Kullanıcı ${userId} hesabına ${amountSOL.toFixed(4)} SOL yüklendi. Yeni bakiye: ${user.balance.toFixed(4)} SOL`);
  }
}

// Ödemeleri izleme
async function watchPaymentsForUser(user) {
  try {
    const targetWallet = new PublicKey(user.wallet);
    const signatures = await connection.getSignaturesForAddress(targetWallet, { limit: 5 });

    for (let sig of signatures) {
      if (processedSignatures.has(sig.signature)) continue;

      const tx = await connection.getTransaction(sig.signature, { 
        commitment: "confirmed", 
        maxSupportedTransactionVersion: 0 
      });

      if (tx && tx.meta && tx.meta.postBalances && tx.transaction && tx.transaction.message) {
        const accountKeys = tx.transaction.message.accountKeys.map(k => k.toString());
        const walletIndex = accountKeys.indexOf(targetWallet.toString());

        if (walletIndex !== -1) {
          const amountLamports = tx.meta.postBalances[walletIndex] - tx.meta.preBalances[walletIndex];
          const amountSOL = amountLamports / 1e9;

          if (amountSOL > 0) {
            console.log(`✅ Kullanıcı ${user.id} için yeni ödeme: ${amountSOL.toFixed(4)} SOL`);
            console.log(`🔗 İşlem: https://solscan.io/tx/${sig.signature}`);
            creditUserBalance(user.id, amountSOL);
          }
        }
      }

      processedSignatures.add(sig.signature);
    }
  } catch (err) {
    console.error("❌ RPC hatası:", err.message);
  }
}

// API endpoint: kullanıcı tuşa bastığında cüzdan oluştur
app.post("/create-wallet", (req, res) => {
  const { userId } = req.body;
  const user = createUserWallet(userId);
  res.json({ publicKey: user.wallet }); // frontend’e sadece public key döner
});

// Ödemeleri periyodik kontrol
setInterval(() => {
  for (const user of users) {
    watchPaymentsForUser(user);
  }
}, 20000); // her 20 saniyede bir kontrol

// Server başlat
app.listen(3000, () => console.log("🚀 Server 3000 portunda çalışıyor..."));
