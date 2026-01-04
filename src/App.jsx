import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [metal, setMetal] = useState("gold");
  const [pricePerGram, setPricePerGram] = useState(10000);
  const [weight, setWeight] = useState(10);
  const [purity, setPurity] = useState("22K");
  const [making, setMaking] = useState(10);

  const purityMap = {
    "24K": 1,
    "22K": 0.916,
    "18K": 0.75,
  };

  useEffect(() => {
    async function fetchMetalPrice() {
      try {
        const endpoint =
          metal === "gold"
            ? "https://www.goldapi.io/api/XAU/INR"
            : "https://www.goldapi.io/api/XAG/INR";

        const res = await fetch(endpoint, {
          headers: {
            "x-access-token": import.meta.env.VITE_GOLD_API_KEY,
            "Content-Type": "application/json",
          },
        });

        if (!res.ok) throw new Error("API failed");

        const data = await res.json();

        if (metal === "gold") {
          setPricePerGram(data.price_gram_24k);
        } else {
          setPricePerGram(data.price_gram_999);
        }
      } catch{
        console.error("Fallback price used");
        setPricePerGram(metal === "gold" ? 10000 : 75);
      }
    }

    fetchMetalPrice();
  }, [metal]);

  const effectivePurity =
    metal === "gold" ? purityMap[purity] : 1;
  const basePrice = pricePerGram * weight * effectivePurity;

  const makingCharge = (basePrice * making) / 100;

  const DELHI_PREMIUM_PERCENT = 10;
  const GST_PERCENT = 3;

  const premiumAmount = (basePrice * DELHI_PREMIUM_PERCENT) / 100;
  const gstAmount = (basePrice * GST_PERCENT) / 100;

  const finalPrice =
    basePrice + makingCharge + premiumAmount + gstAmount;

  return (
    <div className="container">
      <h1>💍 Jewellery Price Calculator</h1>

      {/* METAL TOGGLE */}
      <div className="toggle">
        <button
          className={metal === "gold" ? "active" : ""}
          onClick={() => setMetal("gold")}
        >
          Gold
        </button>
        <button
          className={metal === "silver" ? "active" : ""}
          onClick={() => setMetal("silver")}
        >
          Silver
        </button>
      </div>

      <p className="note">
        Delhi retail estimate (includes GST & local premium)
      </p>

      <label>
        Weight (grams)
        <input
          type="number"
          value={weight}
          onChange={(e) => setWeight(Number(e.target.value))}
        />
      </label>

      {metal === "gold" && (
        <label>
          Purity
          <select
            value={purity}
            onChange={(e) => setPurity(e.target.value)}
          >
            <option>24K</option>
            <option>22K</option>
            <option>18K</option>
          </select>
        </label>
      )}

      <label>
        Making Charges (%)
        <input
          type="number"
          value={making}
          onChange={(e) => setMaking(Number(e.target.value))}
        />
      </label>

      <div className="result">
        <p>
          {metal === "gold" ? "Gold" : "Silver"} Price: ₹
          {pricePerGram.toFixed(2)} / gram
        </p>
        <h2>Total Price: ₹{finalPrice.toFixed(2)}</h2>
      </div>
    </div>
  );
}

export default App;
