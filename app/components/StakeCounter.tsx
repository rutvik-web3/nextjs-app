"use client";

import { useEffect } from "react";
import useCounter from "@/app/customHooks/useCounter";

export default function StakeCounter() {
 const {count, increment, decrement} = useCounter();

  useEffect(() => {
    console.log("Counter shown (like $onInit)");
    return () => console.log("Counter removed (like $onDestroy)");
  }, []);

  return (
    <div className="flex gap-2 items-center">
      <button className="bg-button text-white px-4 py-2 rounded cursor-pointer hover:bg-light hover:text-black transition-colors duration-300" onClick={decrement}>-</button>
      <span className="text-lg font-medium">{count}</span>
      <button className="bg-button text-white px-4 py-2 rounded cursor-pointer hover:bg-light hover:text-black transition-colors duration-300" onClick={increment}>+</button>
    </div>
  );
}
