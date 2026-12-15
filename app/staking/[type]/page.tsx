// "use client";

import { Metadata, ResolvingMetadata } from "next"
import { Suspense } from "react";
import NotFound from "./not-found";


type Props = {
  params: Promise<{ type: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export async function generateMetadata({ params, searchParams }: Props, parent: ResolvingMetadata): Promise<Metadata> {
  // read route params
  const { type } = await params;
  const { wallet } = await searchParams;
  return {
    title: "Staking " + type + " for wallet " + wallet,
  }
}

export default function StakingTypePage(props: Props) {
  return (
     <Suspense fallback={<p>Loading staking details...</p>}>
      <PageContent {...props} />
    </Suspense>
  )
}
const COINS: Record<string, string> = {
  eth: "ethereum",
  sol: "solana",
  matic: "matic-network",
};

async function getPrice(coinId: string) {
  const res = await fetch(
    `https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=usd`
  );
  const data = await res.json();
  return data[coinId].usd;
}

async function PageContent({params, searchParams}: Props) {
  const { type } = await params;
  const { wallet } = await searchParams;
  const STAKING_TYPES = ["eth", "sol", "matic"];
  if (!STAKING_TYPES.includes(type)) {
    return <NotFound />;
  }
  const coinId = COINS[type];
  const price = await getPrice(coinId);
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-center py-32 px-16 bg-white dark:bg-black sm:items-start">
        <h1>Staking Type : {type}</h1>
        <p>Wallet: {wallet}</p>
        <p>Price: {price} USD</p>
      </main>
    </div>
  );
}
