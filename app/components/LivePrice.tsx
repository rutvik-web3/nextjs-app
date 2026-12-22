
"use client";

import { useEffect, useState } from "react";

export default function LivePrice({ coinId, initialPrice }: { coinId: string, initialPrice: number }) {
    const [price, setPrice] = useState(initialPrice);
    const [error, setError] = useState(null as string | null);


    useEffect(() => {
        async function loadPrice() {
            try {
                const res = await fetch(
                    `https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=usd`
                );
                if (res.ok) {
                    const data = await res.json();
                    setPrice(data[coinId].usd);
                    setError(null);
                }
            } catch (err) {
                setError('Failed to fetch updated price:' +err);
            }
        }
        loadPrice();
        const id = setInterval(loadPrice, 300000);
        return () => clearInterval(id)
    }, [coinId]);

    if (error) return <p>{error}</p>;
    if (price === null) return <p>Loading price...</p>;
    return <p>Live price: {price} USD</p>;
}