import { useState } from "react";

export default function useCounter(initialValue: number = 0) {
    const [count, setCounter] = useState(initialValue);
    const increment = () => setCounter(count + 1);
    const decrement = () => setCounter(count - 1);
    return { count, increment, decrement };
}