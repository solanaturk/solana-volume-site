"use client";
import { useState } from "react";

export default function Page() {
  const [tokenAddress, setTokenAddress] = useState("");
  const [amount, setAmount] = useState("0.1");
  const paymentAddress = "CCQBUnQpozcE3VkUSmnYBNhEu8XGFZQnNzMEQeAJmEfX"; // sabit ödeme adresi

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert(`Token: ${tokenAddress}\nMiktar: ${amount} SOL\nÖdeme adresi: ${paymentAddress}`);
  };

  return (
    <div style={{ fontFamily: "Arial", padding: "40px" }}>
      <h1>Solana Volume Bot</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Token Adresi (CA): </label>
          <input
            type="text"
            value={tokenAddress}
            onChange={(e) => setTokenAddress(e.target.value)}
            placeholder="Token mint adresini gir"
            style={{ width: "400px", margin: "10px" }}
          />
        </div>
        <div>
          <label>Hacim Miktarı (SOL): </label>
          <select value={amount} onChange={(e) => setAmount(e.target.value)}>
            <option value="0.1">0.1 SOL</option>
            <option value="0.5">0.5 SOL</option>
            <option value="1">1 SOL</option>
            <option value="5">5 SOL</option>
          </select>
        </div>
        <button type="submit" style={{ marginTop: "20px" }}>Başlat</button>
      </form>

      <div style={{ marginTop: "30px", padding: "20px", border: "1px solid #ccc" }}>
        <h3>Ödeme Adresi:</h3>
        <p>{paymentAddress}</p>
        <p>Lütfen seçtiğiniz miktarı bu adrese gönderin.</p>
      </div>
    </div>
  );
}
