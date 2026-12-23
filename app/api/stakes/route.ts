import { getStakes, addStake, stakeType } from "@/app/lib/stake-database";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") ?? undefined;
  return Response.json(getStakes(type as "string"));
}

export async function POST(request: Request) {
  const stake: stakeType = await request.json();
  console.log("POST /api/stakes", stake);
  // Here you would typically save the stake to your database
 
  return Response.json(addStake(stake.type, stake.amount, stake.wallet));
}