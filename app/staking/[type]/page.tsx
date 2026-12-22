
import { Metadata } from "next"
import { Suspense } from "react";
import NotFound from "./not-found";
import LivePrice from "@/app/components/LivePrice";
import StakeForm from "@/app/components/StakeForm";
import Loading from "@/app/components/Loading";
import { getPrice } from "@/app/lib/prices";
import { useWallet } from "@/app/context/WalletContext";


type Props = {
  params: Promise<{ type: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  // read route params
  const { type } = await params;
  const { wallet } = await searchParams;
  return {
    title: "Staking " + type + " for wallet " + wallet,
  }
}

export default function StakingTypePage(props: Props) {
  return (
    <Suspense fallback={<Loading/>}>
      <PageContent {...props} />
    </Suspense>
  )
}
const COINS: Record<string, string> = {
  eth: "ethereum",
  sol: "solana",
  matic: "matic-network",
};

async function PageContent({params, searchParams}: Props) {
  const { type } = await params;
  const { wallet } = await searchParams;
  //  const walletContext = useWallet();
  const STAKING_TYPES = ["eth", "sol", "matic"];
  if (!STAKING_TYPES.includes(type)) {
    return <NotFound />;
  }
  const coinId = COINS[type];
  const price = await getPrice(coinId);

  return (
    <div className="flex flex-col flex-1 items-center justify-center">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-center py-16 px-16">
        <h1>Staking Type : {type}</h1>
        {/* <p>Wallet: {wallet}</p> */}
        <p>Initial Price: {price} USD</p>
        <LivePrice coinId={coinId} initialPrice={price} />
        <StakeForm type={type} />
      </main>
    </div>
  );
}
