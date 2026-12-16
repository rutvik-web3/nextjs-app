
"use client";

import { useEffect, useRef, useState } from "react";
import { useWallet } from "../context/WalletContext";

export default function StakeForm() {
    const inputRef = useRef<HTMLInputElement>(null);
    const submit = useRef(0);
    const [amount, setAmount] = useState("");
    const isValid = Number(amount) > 0;
     const walletContext = useWallet();
    console.log("walletContext in StakeForm =", walletContext);

    const submitNow = (e) => {
        e.preventDefault();
        const amount = (e.target as any).amount.value;
        // alert(`Staking ${amount} tokens...`);
        console.log(amount,e);
    }

    useEffect(()=>{
        inputRef.current?.focus();
    },[])

  return (
    <form className="flex flex-col gap-4" 
        // onSubmit={submitNow}
        onSubmit={(e) => {
        e.preventDefault();
        console.log("Stake", amount);
        // setAmount("");
        inputRef.current?.focus();
      }}
    >
      <label htmlFor="amount">Amount to stake   for wallet {walletContext.address}:</label>
      <input 
        ref={inputRef}
        type="number" 
        id="amount" 
        name="amount" 
        className="border p-2 rounded" 
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />
      <button type="submit" ref={submit} className="bg-blue-500 text-white p-2 rounded disabled:opacity-30" disabled={!isValid || !walletContext.address}>Stake</button>
    </form>
  );
}