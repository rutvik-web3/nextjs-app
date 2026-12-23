
"use client";

import { useActionState, useEffect, useOptimistic, useRef, useState } from "react";
import { useWallet } from "../context/WalletContext";
// import { stake, StakeState, getStakeFromServer } from "../staking/action";
// import { useFormStatus } from "react-dom";
import { stakeType } from "../lib/stake-database";
import StakeHistory from "./StakeHistory";

export default function StakeForm({ type }: { type: string }) {
  // const initialState: StakeState = { error: null, success: null };
  // const [state, formAction, pending] = useActionState(stake, initialState);
  const [pending, setPending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  // const submit = useRef(0);
  const [amount, setAmount] = useState("");
  const [stakeList, setStakeList] = useState<stakeType[]>([]);
  const isValid = Number(amount) > 0;
  const walletContext = useWallet();

  function getStakeList() {
    fetch("/api/stakes?type=" + type)
      .then((response) => response.json())
      .then((data) => {
        console.log("Fetched stakes:", data);
        setStakeList(data);
      });
  }
  function saveStake() {
    addOptimistic({ type: type, amount: Number(amount), wallet: walletContext.address?.toLocaleLowerCase() });
    setPending(true);
    fetch("/api/stakes", {
      method: "POST",
      body: JSON.stringify({ type: type, amount: amount, wallet: walletContext.address?.toLocaleLowerCase() }),
    }).then((response) => response.json())
      .then((data) => {
        console.log("Stake added:", data);
        setPending(false);
        setAmount("");
        getStakeList();
      });
  }

  const [optimisticStakes, addOptimistic] = useOptimistic(stakeList, (current, newStake: stakeType) => [...current, newStake]);

  useEffect(() => {
    inputRef.current?.focus();
    getStakeList();
  }, [])


  return (
    <>
      <form className="flex flex-col gap-4" action={saveStake}>
        <label htmlFor="amount">Amount to stake for wallet {walletContext.address}:</label>
        <input type="hidden" name="type" value={type} />
        <input type="hidden" name="wallet" value={walletContext.address?.toLocaleLowerCase()} />
        <input
          ref={inputRef}
          type="number"
          id="amount"
          name="amount"
          className="border p-2 rounded"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <button type="submit" className="bg-blue-500 text-white p-2 rounded disabled:opacity-30"
          disabled={!isValid || !walletContext.address || pending}>
          {pending ? "Staking..." : "Stake Now"}
        </button>
        {/* {state.error && <p className="text-red-600">{state.error}</p>} */}
        {/* {state.success && <p className="text-green-600">{state.success.toString()}</p>} */}
      </form>
      <p className="text-green-600 mt-2">Staked list for wallet {walletContext.address}:</p>
      <div className="hr"></div>
      <ul  className="flex flex-col gap-2 p-5 my-5 border-t border-b bg-amber-50 w-auto">
        {optimisticStakes.map((stake) => (
          <li key={stake.id}>
            <span className="font-semibold inline-block min-w-10">{stake.amount}</span>| 
            <span className="font-semibold inline-block min-w-10 px-5">{stake.type.toUpperCase()}</span>| 
            <span className="font-semibold inline-block min-w-10 ps-5">{new Date(stake.createdAt).toLocaleTimeString()}</span>
          </li>
        ))}
      </ul>
      <StakeHistory stakes={stakeList} />
    </>
  );
}