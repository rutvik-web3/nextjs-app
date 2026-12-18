"use server";

import { revalidatePath } from "next/cache";
import { addStake, getStakes, stakeType } from "../lib/stake-database";


export type StakeState = { error: string | null, success:string | null };

const ALLOWED = ["eth", "sol", "matic"];

export async function stake( prevState: StakeState, formData: FormData): Promise<StakeState> {
  const type = String(formData.get("type"));
  const amount = Number(formData.get("amount"));
  const wallet = String(formData.get("wallet"));

  if (!ALLOWED.includes(type)) return { error: "Unknown token", success: null };
  if (!(amount > 0)) return { error: "Enter an amount above 0", success: null };

  // await new Promise((resolve) => setTimeout(resolve, 1000)); // pretend it's slow
  addStake(type, amount, wallet);
  revalidatePath(`/staking/${type}`);

  return { error: null, success: `Staked successfully ${amount} ${type.toUpperCase()}` };
}

export async function getStakeFromServer(type: string): Promise<stakeType[]> {
  return await getStakes(type);
}