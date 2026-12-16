"use client";

import StakeCounter from "../components/StakeCounter";

export default function Staking() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16">
        <h1 className="text-3xl font-bold mb-8">This is the Staking Page</h1>
         <StakeCounter />
      </main>
    </div>
  );
}
