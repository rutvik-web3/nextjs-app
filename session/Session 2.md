# Session 2 review

Dec 15, 2026 @Rutvik Ghaskata

Session 2 teaches React hooks on our staking app ([rutvik-web3/nextjs-app](https://github.com/rutvik-web3/nextjs-app)). By the end, the app has a live price, a stake form and a shared wallet state, all built with hooks. As in Session 1, each idea is explained in AngularJS terms first.

## Before the session

Session 2 starts where Session 1 ended. Check these before we begin:

- [ ] Tasks 1 to 3 are done and in `main` (covered in Session 1)
- [ ] Your local copy is up to date: `git checkout main`, then `git pull`
- [ ] `npm run build` finishes with no errors
- [ ] The app is running with `npm run dev` and the browser console is open
- [ ] Tasks 4 and 5 from the Session 1 doc have been read once (no need to code them yet)

The one idea to carry in from Session 1: components run on the server unless the file starts with `"use client"`. Hooks only work in client components, because they need the browser to keep state between clicks.

## What we cover

The session runs about 2 hours: a short Session 1 review, then five hooks, each followed by one exercise in the app.

| Time | Topic | What you'll be able to do |
| --- | --- | --- |
| 10 min | Session 1 review | Explain the build fix and why the bonus fetch never showed in the Network tab |
| 10 min | Server vs client components | Decide when a file needs `"use client"` |
| 15 min | `useState` (Task 4) | Hold values that change on click, like `$scope` |
| 25 min | `useEffect` (Tasks 4 and 6) | Run code on mount, on change and on removal, like `$onInit`, `$watch` and `$onDestroy` |
| 15 min | `useRef` (Task 7) | Reach a DOM element or keep a value without re-rendering |
| 20 min | `useContext` (Task 8) | Share state across pages, like an AngularJS service |
| 15 min | Custom hooks (Task 5) | Move reusable logic out of a component |
| 10 min | Rules of hooks + wrap-up | Avoid the two mistakes that break every hook |

### Session 1 review questions

We open with these. Answer them out loud, not in code:

1. Why did a second `<html>` tag in `app/staking/layout.tsx` break the build?
2. What is the difference between `<Link>` and a plain `<a>` tag?
3. In the bonus task, why was the price request missing from the browser's Network tab? (It ran on the server, before the HTML was sent.)
4. What does `notFound()` do that a redirect would not?

### The two rules of hooks

1. Call hooks only at the top level of a component or custom hook. Never inside an `if`, a loop or a nested function, because React matches hooks by call order.
2. Call hooks only from React components or functions whose name starts with `use`.

## Hooks to cover

We cover five hooks: `useState`, `useEffect`, `useRef`, `useContext` and custom hooks. `useMemo` and `useCallback` wait until a later session, because they only fix speed problems the app doesn't have yet.

| Hook | AngularJS equivalent | Where it goes in our app | Exercise |
| --- | --- | --- | --- |
| `useState` | `$scope.amount = 0` | Stake counter buttons | Task 4 (Session 1 doc) |
| `useEffect` | `$onInit`, `$watch`, `$onDestroy` | Counter logs, live price refresh | Task 4, Task 6 |
| `useRef` | `$element[0]` or a plain variable | Auto-focus the stake amount input | Task 7 |
| `useContext` | A service injected into many controllers | Connected wallet shown in the navbar and on staking pages | Task 8 |
| Custom hook | A reusable service or factory | `useCounter`, `useWallet` | Task 5 (Session 1 doc) |

Tasks 4 and 5 are already written in the Session 1 doc. We do them first, then the three below.

### How `useEffect` decides when to run

The second argument, the dependency list, controls everything:

| Dependency list | Runs | AngularJS equivalent |
| --- | --- | --- |
| `[]` | Once, after the first render | `$onInit` |
| `[coinId]` | After the first render and whenever `coinId` changes | `$scope.$watch('coinId', ...)` |
| Left out | After every render (rarely what you want) | A `$watch` with no expression |
| The returned function | Before the next run and when the component is removed | `$onDestroy` |

In `npm run dev`, React runs each effect twice on mount to catch missing cleanup. That is why "Counter shown" prints twice in Task 4. It does not happen in `npm run build`.

### Task 6: A live price that refreshes (about 25 min)

The bonus task fetched the price on the server, once. This version fetches it in the browser and refreshes every 30 seconds, so it needs `useEffect` and cleanup.

1. Create `app/components/LivePrice.tsx`:

```tsx
"use client";

import { useEffect, useState } from "react";

export default function LivePrice({ coinId }: { coinId: string }) {
  const [price, setPrice] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch(
          `https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=usd`
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!cancelled) {
          setPrice(data[coinId].usd);
          setError(null);
        }
      } catch {
        if (!cancelled) setError("Could not load price");
      }
    }

    load();
    const id = setInterval(load, 30_000);

    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [coinId]);

  if (error) return <p>{error}</p>;
  if (price === null) return <p>Loading price...</p>;
  return <p>Live price: {price} USD</p>;
}
```

2. In `app/staking/[type]/page.tsx`, add `<LivePrice coinId={COINS[type]} />` under the server price from the bonus task.
3. Open the Network tab. The request now appears every 30 seconds. Compare this with the bonus task.
4. Comment out `clearInterval(id)`, then switch between `/staking/eth` and `/staking/sol` a few times using the navbar. Watch the requests pile up, then put the line back.

**Done when:** the price updates on its own, the request shows in the Network tab, and you can explain what breaks without the cleanup function.

### Task 7: Auto-focus the stake form with `useRef` (about 15 min)

In AngularJS you might reach the element through `$element[0].querySelector(...)`. In React you attach a ref and read `ref.current`. Changing a ref never re-renders the component, unlike state. The input itself is controlled: `value` plus `onChange` replaces `ng-model`.

1. Create `app/components/StakeForm.tsx`:

```tsx
"use client";

import { useEffect, useRef, useState } from "react";

export default function StakeForm() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [amount, setAmount] = useState("");

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const isValid = Number(amount) > 0;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        console.log("Stake", amount);
        setAmount("");
        inputRef.current?.focus();
      }}
      className="flex gap-2"
    >
      <input
        ref={inputRef}
        type="number"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        placeholder="Amount to stake"
        className="border p-1"
      />
      <button type="submit" disabled={!isValid}>
        Stake
      </button>
    </form>
  );
}
```

2. Add `<StakeForm />` to the staking type page.
3. Add a second ref, `const submits = useRef(0)`, increase it on each submit and log it. Notice the screen doesn't change.

**Done when:** the input is focused when the page opens, the button is disabled for empty or zero amounts, and you can say when to pick a ref over state.

### Task 8: Share the wallet with `useContext` (about 20 min)

In AngularJS, a `WalletService` injected into many controllers shares one wallet address. In React, a context provider wraps the app and any client component reads it with `useContext`. Unlike the custom hook in Task 5, every component here sees the same state.

1. Create `app/context/WalletContext.tsx`:

```tsx
"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

type Wallet = {
  address: string | null;
  connect: (address: string) => void;
  disconnect: () => void;
};

const WalletContext = createContext<Wallet | null>(null);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  return (
    <WalletContext.Provider
      value={{ address, connect: setAddress, disconnect: () => setAddress(null) }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const wallet = useContext(WalletContext);
  if (!wallet) throw new Error("useWallet must be used inside WalletProvider");
  return wallet;
}
```

2. In `app/layout.tsx`, wrap `<Navbar />` and `{children}` in `<WalletProvider>`. The layout stays a server component; it can render a client provider around server content.
3. Create `app/components/WalletButton.tsx` as a client component. It calls `useWallet()` and shows a "Connect" button that calls `connect("0xabc")`, or the address and a "Disconnect" button. Add it to the navbar.
4. On the staking type page, show the address from `useWallet()` inside `StakeForm`, and disable the Stake button when no wallet is connected.

**Done when:** connecting in the navbar updates the staking page at once, the address survives navigating between pages, and you can explain how this differs from Task 5's `useCounter`.

## What comes after hooks

After hooks, the next step is data and forms: Session 3 makes the stake form actually save something. After that, we replace the fake wallet from Task 8 with a real one. Each session builds on the app as it stands after the one before.

1. **Session 3: Data fetching and forms.** When to fetch on the server (bonus task) versus in the browser (Task 6). Server Actions for submitting the stake form without writing an API route. Showing pending and error states with `useActionState` and `useFormStatus`. Route Handlers (`app/api/.../route.ts`) as the Next.js version of a backend endpoint called with `$http`.
2. **Session 4: Connecting a real wallet.** Replace the fake `WalletProvider` with wagmi and viem. Connect MetaMask, read the account and balance, and switch networks. The `useWallet` hook from Task 8 becomes a thin wrapper around wagmi's `useAccount`.
3. **Session 5: Reading and writing the staking contract.** Read staked balances with `useReadContract`. Send a stake transaction with `useWriteContract` and wait for confirmation. Handle rejected and failed transactions in the UI.
4. **Session 6: Performance, testing and deployment.** `useMemo`, `useCallback` and `React.memo`, now that there is real data to slow things down. Component tests with Vitest and React Testing Library. Deploying to Vercel with environment variables.

The order can change after Session 2. If hooks still feel new, Session 3 opens with another round of hook exercises before moving on.

## After the session

Session 2 is done when every task below is committed and you can answer the review questions without notes.

### Checklist

- [ ] Task 4: stake counter with `useState` and `useEffect`
- [ ] Task 5: `useCounter` custom hook, two independent counters
- [ ] Task 6: `LivePrice` refreshing every 30 seconds, with cleanup
- [ ] Task 7: `StakeForm` with auto-focus and validation
- [ ] Task 8: `WalletProvider`, `useWallet` and `WalletButton`
- [ ] One commit per task on `main`, pushed to GitHub

### Review questions

1. Why can't a server component use `useState`?
2. What happens if an effect starts an interval and has no cleanup function?
3. When would you use a ref instead of state?
4. Two components call `useCounter()`, and two call `useWallet()`. Why do the first two have separate numbers but the last two share one address?
5. Why does React complain if a hook is called inside an `if`?

### Prep for Session 3

- Read the Next.js guide on [Server Actions and forms](https://nextjs.org/docs/app/getting-started/updating-data) once.
- Think about where the stake amount should go when the form is submitted. We'll build that together.

If you're stuck for more than 20 minutes on any task, message me.
