
export type stakeType = {
  wallet: string;
  id: number;
  type: string;
  amount: number;
  createdAt: string;
};

const stores = globalThis as unknown as { stakes: stakeType[] };
const stakeList: stakeType[] = stores.stakes || [];

export function getStakes(type: string): stakeType[] {
    console.log("getStakes", type, stakeList);
  return  type ? stakeList.filter((stake) => stake.type === type) : stakeList;
}

export function addStake(type: string, amount: number, wallet: string): stakeType[] {
    console.log("addStake", type, amount, wallet);
    const newStake = {
    wallet:wallet,
    id: stakeList.length + 1,
    type: type,
    amount: amount,
    createdAt: new Date().toISOString(),
    }
  stakeList.push(newStake);
//   console.log("stakeList", stakeList);
  return stakeList;
}