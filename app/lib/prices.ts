
export async function getPrice(coinId: string): Promise<number> {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const res = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=usd`,
        { next: { revalidate: 60 } }
    );
    const data = await res.json();
    // console.log("Price data:", data);
    if (!data[coinId]) throw new Error(`Unknown coin: ${coinId}`);
    if (data?.status?.error_code) return 0;
    return data[coinId].usd;
}