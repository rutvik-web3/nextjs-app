"use client";

import { memo, useCallback, useMemo, useState } from "react";
import { stakeType } from "../lib/stake-database";


const StakeRow = memo(function StakeRow({ stake, onSelect,}: { stake: stakeType; onSelect: (id: number) => void;}) {
  console.log("render row", stake.id);
  return (
    <li onClick={() => onSelect(stake.id)} className="cursor-pointer">
      {stake.amount} {stake.type.toUpperCase()}
    </li>
  );
});

export default function StakeHistory({ stakes }: { stakes: stakeType[] }) {
  const [minAmount, setMinAmount] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [clicks, setClicks] = useState(0);

  const visible = useMemo(() => {
    console.log("filtering");
    return stakes.filter((s) => s.amount >= minAmount);
  }, [stakes, minAmount]);

  const total = useMemo(
    () => visible.reduce((sum, s) => sum + s.amount, 0),
    [visible]
  );

  const handleSelect = useCallback((id: number) => setSelected(id), []);

  return (
    <div className="flex flex-col gap-2">
      <input
        type="number"
        value={minAmount}
        onChange={(e) => setMinAmount(Number(e.target.value))}
        className="border p-1"
      />
      <button onClick={() => setClicks((c) => c + 1)}>Unrelated re-render ({clicks})</button>
      <p>Total shown: {total}</p>
      <p>Selected stake: {selected ?? "none"}</p>
      <ul>
        {visible.map((s) => (
          <StakeRow key={s.id} stake={s} onSelect={handleSelect} />
        ))}
      </ul>
    </div>
  );
}
