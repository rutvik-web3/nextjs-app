
"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useWallet } from "../context/WalletContext";
import { stake, StakeState, getStakeFromServer } from "../staking/action";
import { useFormStatus } from "react-dom";
import { stakeType } from "../lib/stake-database";

export default function StakeForm({type}: { type: string }) {
    const initialState: StakeState = { error: null, success: null };
    const [state, formAction, pending] = useActionState(stake, initialState);
    const inputRef = useRef<HTMLInputElement>(null);
    // const submit = useRef(0);
    const [amount, setAmount] = useState("");
    const [stakeList, setStakeList] = useState<stakeType[]>([]);
    const isValid = Number(amount) > 0;
    const walletContext = useWallet();

    // const submitNow = (e) => {
    //     e.preventDefault();
    //     const amount = (e.target as any).amount.value;
    //     saveStake(amount);
    //     // submit.current++;
    //     // console.log("submit", submit.current);
    // }

    useEffect(()=>{ 
        getStakeFromServer(type).then((stakes) => setStakeList(stakes));
    }, [state.success, type])

    useEffect(()=>{
        inputRef.current?.focus();
        getStakeFromServer(type).then((stakes) => setStakeList(stakes));
    }, [type])

  return (
    <>
    <form className="flex flex-col gap-4" action={formAction}>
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
        {state.error && <p className="text-red-600">{state.error}</p>}
        {/* {state.success && <p className="text-green-600">{state.success.toString()}</p>} */}
    </form>
    <p className="text-green-600 mt-2">Staked list for wallet {walletContext.address}:</p> 
    <ul>
        {stakeList.map((stake) => (
             <li key={stake.id}>{stake.amount} | {stake.type} | {new Date(stake.createdAt).toLocaleTimeString()}</li>
        ))}
    </ul>
    </>
  );
}