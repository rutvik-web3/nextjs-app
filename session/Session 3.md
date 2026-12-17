# Session 3: Advanced React and Next.js

Dec 17, 2026 @Rutvik Ghaskata

Session 3 takes the staking app ([rutvik-web3/nextjs-app](https://github.com/rutvik-web3/nextjs-app)) from working to production-grade. By the end, the stake form saves data through a Server Action, slow parts of the page stream in, errors show a recovery screen, and the stake history stays fast. As before, each idea starts in AngularJS terms.

## Covered so far

Sessions 1 and 2 built the app’s pages and its interactive parts. Everything is in `main`.

| Session | Topics | Tasks |
| --- | --- | --- |
| Session 1: Next.js basics | Folder routing, `page.tsx` and `layout.tsx`, dynamic routes with `[type]`, `params` and `searchParams`, `metadata` and `generateMetadata`, `<Link>`, `notFound()`, `loading.tsx`, fetching data in a server component | Tasks 1 to 3 + bonus live price |
| Session 2: React hooks | Server vs client components and `"use client"`, `useState`, `useEffect` with dependencies and cleanup, `useRef`, controlled inputs, `useContext`, custom hooks, the rules of hooks | Tasks 4 to 8 |

Three ideas from those sessions carry straight into this one:

- Server components can `await` data directly; client components handle clicks and state.
- `loading.tsx` shows while a whole page waits. This session shows how to wait for just one part.
- The fetch in the bonus task ran on the server, which is why the browser never saw it. Server Actions use the same idea for writing data.

## Before the session

Check these before we begin:

- [ ] Tasks 4 to 8 from Session 2 are done and pushed to `main`
- [ ] Your local copy is up to date: `git checkout main`, then `git pull`
- [ ] `npm run build` finishes with no errors
- [ ] The app is running with `npm run dev`, with the browser console and Network tab open

This session adds two shared files that later tasks import. This is where they go:

```text
app/
  lib/
    prices.ts           getPrice(), used by Task 9
    stakes.ts           in-memory stake store, used by Tasks 11 to 13
  api/stakes/route.ts   GET /api/stakes (Task 12)
  staking/
    actions.ts          the stake Server Action (Task 11)
    [type]/
      page.tsx
      Price.tsx         streamed price (Task 9)
      error.tsx         error screen (Task 10)
  components/
    StakeForm.tsx       rewritten in Task 11
    StakeHistory.tsx    Task 13
```

If you’re stuck for more than 20 minutes, message me.

## What we cover in Session 3

The session runs about 2.5 hours: a short Session 2 review, then five tasks that each add one advanced idea to the app.

| Time | Topic | What you’ll be able to do |
| --- | --- | --- |
| 10 min | Session 2 review | Explain effects, cleanup, refs and context without notes |
| 25 min | Streaming with `Suspense` (Task 9) | Show the page at once and let one slow part load later; cache a fetch with `revalidate` |
| 20 min | Error boundaries (Task 10) | Catch a failure in one route and offer a “Try again” button |
| 35 min | Server Actions (Task 11) | Save form data on the server with no API code, and show pending and error states |
| 15 min | Route Handlers (Task 12) | Build a JSON endpoint and know when to use it instead of a Server Action |
| 30 min | `useMemo`, `useCallback`, `memo` (Task 13) | Stop work and re-renders that don’t need to happen |
| 15 min | Wrap-up | Answer the review questions |

### Session 2 review questions

1. What does the function returned from `useEffect` do, and when does it run?
2. When would you pick `useRef` over `useState`?
3. Why do two `useCounter()` calls keep separate numbers, but two `useWallet()` calls share one address?

### Advanced ideas in AngularJS terms

| Idea | In AngularJS | In React / Next.js |
| --- | --- | --- |
| Partial loading | `ng-if="vm.loaded"` with a spinner per section | `<Suspense fallback={...}>` around a slow server component |
| Error screen | `$routeChangeError` or a `.catch()` in each controller | `error.tsx` catches errors for its route folder |
| Submitting a form | `ng-submit` calls a controller, which calls `$http.post` to an API | `<form action={serverAction}>` runs a server function directly |
| Pending state | `vm.saving = true` before the request, `false` after | `useFormStatus()` gives `pending` |
| API endpoint | A separate backend route | `app/api/.../route.ts` exporting `GET` or `POST` |
| Caching | `$http` with `cache: true` | `fetch(url, { next: { revalidate: 60 } })` |
| Avoiding repeat work | One-time bindings `::value`, `track by` | `useMemo`, `useCallback`, `memo` |

## Task 9: Stream the slow price with `Suspense` (about 25 min)

Right now the whole staking page waits for the price API, and `loading.tsx` covers everything until it answers. With `Suspense`, the heading, form and counter appear at once, and only the price shows a placeholder. It’s like giving one section of an AngularJS view its own `ng-if` spinner, except the server streams the HTML in as each part finishes.

1. Move the fetch out of the page into `app/lib/prices.ts`. The 2-second delay is on purpose, so the streaming is easy to see. `revalidate: 60` caches the answer for 60 seconds, which also keeps us under the free API’s rate limit.

```ts
export async function getPrice(coinId: string): Promise<number> {
  await new Promise((resolve) => setTimeout(resolve, 2000));

  const res = await fetch(
    `https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=usd`,
    { next: { revalidate: 60 } }
  );
  if (!res.ok) throw new Error(`Price API returned ${res.status}`);

  const data = await res.json();
  if (!data[coinId]) throw new Error(`Unknown coin: ${coinId}`);
  return data[coinId].usd;
}
```

2. Create `app/staking/[type]/Price.tsx`, an async server component:

```tsx
import { getPrice } from "../../lib/prices";

export default async function Price({ coinId }: { coinId: string }) {
  const price = await getPrice(coinId);
  return <p>Price: {price} USD</p>;
}
```

3. In `app/staking/[type]/page.tsx`, delete the old `getPrice` function and the `await getPrice(...)` line. Render the price inside `Suspense` instead:

```tsx
import { Suspense } from "react";
import Price from "./Price";

// inside the returned JSX
<Suspense fallback={<p>Loading price...</p>}>
  <Price coinId={COINS[type]} />
</Suspense>
```

4. Reload `/staking/eth`. Then reload again within 60 seconds and watch the server terminal: the second load does not call the API.

**Done when:** the heading and form show straight away, the price appears about 2 seconds later, and you can explain the difference between `loading.tsx` and `Suspense`.

## Task 10: Catch failures with `error.tsx` (about 20 min)

If the price API fails today, the whole page crashes. An `error.tsx` file is an error boundary for its folder: React shows it in place of the broken page, and the navbar and layout keep working. Think of it as one `$routeChangeError` handler per route, with a retry button built in.

1. Create `app/staking/[type]/error.tsx`. It must be a client component, because the retry button needs a click handler:

```tsx
"use client";

export default function StakingError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="p-4">
      <h2>Could not load this staking page</h2>
      <p>{error.message}</p>
      <button onClick={() => reset()}>Try again</button>
    </div>
  );
}
```

2. Break it on purpose: in `page.tsx`, change `eth: "ethereum"` in `COINS` to `eth: "not-a-coin"`. Open `/staking/eth`.
3. Notice that the navbar and layout still work. The page shows first, then the error screen replaces it when the price fails, because the boundary wraps the whole page.
4. Put `"ethereum"` back and click **Try again**.
5. Run `npm run build`, then `npm start`, and break it again. The message is now generic, with a digest code. Next.js hides server error details from users in production.

**Done when:** a broken coin ID shows your error screen instead of a crash, **Try again** recovers after the fix, and you can say why `error.tsx` needs `"use client"`.

## Task 11: Save stakes with a Server Action (about 35 min)

In AngularJS, saving a form means `ng-submit` calls the controller, the controller calls `$http.post`, and a backend route stores the data. A Server Action removes the middle steps: it’s a function marked `"use server"` that the form calls directly. Next.js turns it into a network request for you.

1. Create the store in `app/lib/stakes.ts`. It keeps stakes in server memory, which is enough for practice; a real app would use a database.

```ts
export type Stake = {
  id: number;
  type: string;
  amount: number;
  createdAt: string;
};

// Kept on globalThis so it survives hot reloads in dev.
// It resets when the server restarts.
const store = globalThis as unknown as { stakes?: Stake[] };
const stakes: Stake[] = (store.stakes ??= []);

export function getStakes(type?: string): Stake[] {
  return type ? stakes.filter((s) => s.type === type) : [...stakes];
}

export function addStake(type: string, amount: number): Stake {
  const stake = {
    id: stakes.length + 1,
    type,
    amount,
    createdAt: new Date().toISOString(),
  };
  stakes.push(stake);
  return stake;
}
```

2. Create the action in `app/staking/actions.ts`. Form data comes from the browser, so check it on the server like any request body:

```ts
"use server";

import { revalidatePath } from "next/cache";
import { addStake } from "../lib/stakes";

export type StakeState = { error: string | null; success: string | null };

const ALLOWED = ["eth", "sol", "matic"];

export async function stake(
  prevState: StakeState,
  formData: FormData
): Promise<StakeState> {
  const type = String(formData.get("type"));
  const amount = Number(formData.get("amount"));

  if (!ALLOWED.includes(type)) return { error: "Unknown token", success: null };
  if (!(amount > 0)) return { error: "Enter an amount above 0", success: null };

  await new Promise((resolve) => setTimeout(resolve, 1000)); // pretend it's slow
  addStake(type, amount);
  revalidatePath(`/staking/${type}`);

  return { error: null, success: `Staked ${amount} ${type.toUpperCase()}` };
}
```

3. Rewrite `app/components/StakeForm.tsx`. `useActionState` holds the action’s last result, and `useFormStatus` tells a button inside the form whether it’s submitting:

```tsx
"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { stake, type StakeState } from "../staking/actions";
import { useWallet } from "../context/WalletContext";

const initialState: StakeState = { error: null, success: null };

function SubmitButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={disabled || pending}>
      {pending ? "Staking..." : "Stake"}
    </button>
  );
}

export default function StakeForm({ type }: { type: string }) {
  const [state, formAction] = useActionState(stake, initialState);
  const { address } = useWallet();

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <input type="hidden" name="type" value={type} />
      <input
        name="amount"
        type="number"
        step="any"
        placeholder="Amount to stake"
        className="border p-1"
      />
      <SubmitButton disabled={!address} />
      {state.error && <p className="text-red-600">{state.error}</p>}
      {state.success && <p className="text-green-600">{state.success}</p>}
    </form>
  );
}
```

4. In `app/staking/[type]/page.tsx`, render `<StakeForm type={type} />`. Below it, list the saved stakes: `const stakes = getStakes(type);`, then `stakes.map(...)` into `<li>` items.
5. Stake a few amounts. Try 0 and an empty box to see the error message. In the Network tab, find the POST request the form sent.

**Done when:** a stake appears in the list after submitting with no page reload, the button says “Staking...” while it waits, and invalid amounts show an error.

## Task 12: A JSON endpoint with a Route Handler (about 15 min)

Server Actions are for your own forms and buttons. When something outside the React app needs the data, such as a mobile app, a script or another service, you need a normal URL that returns JSON. In Next.js that’s a `route.ts` file, the equivalent of a backend endpoint you’d call with `$http.get`.

1. Create `app/api/stakes/route.ts`:

```ts
import { getStakes } from "../../lib/stakes";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") ?? undefined;
  return Response.json(getStakes(type));
}
```

2. Open `http://localhost:3000/api/stakes` and then `/api/stakes?type=eth` in the browser.
3. Run `curl http://localhost:3000/api/stakes` in a terminal. A Server Action can’t be called this way.
4. Add a `POST` function that reads `await request.json()`, checks `amount > 0`, and calls `addStake`. Return `Response.json(stake, { status: 201 })`, or `{ status: 400 }` for bad input.

**Done when:** the endpoint returns the stakes you saved in Task 11, and you can explain when to use a Route Handler and when to use a Server Action.

## Task 13: Skip needless work with `useMemo`, `useCallback` and `memo` (about 30 min)

Every state change re-runs the whole component function, including any filtering or totals inside it, and re-renders its children. AngularJS had a similar cost in the digest cycle, which one-time bindings and `track by` reduced. In React:

| Tool | What it keeps | Use it when |
| --- | --- | --- |
| `useMemo` | A computed value, until its inputs change | The calculation is slow, or its result is passed to a memoized child |
| `useCallback` | The same function object, until its inputs change | You pass the function to a child wrapped in `memo` |
| `memo` | A component’s last render, until its props change | The child re-renders often with the same props |

1. Create `app/components/StakeHistory.tsx`. The `console.log` lines show what runs:

```tsx
"use client";

import { memo, useCallback, useMemo, useState } from "react";
import type { Stake } from "../lib/stakes";

const StakeRow = memo(function StakeRow({
  stake,
  onSelect,
}: {
  stake: Stake;
  onSelect: (id: number) => void;
}) {
  console.log("render row", stake.id);
  return (
    <li onClick={() => onSelect(stake.id)} className="cursor-pointer">
      {stake.amount} {stake.type.toUpperCase()}
    </li>
  );
});

export default function StakeHistory({ stakes }: { stakes: Stake[] }) {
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
      <button onClick={() => setClicks((c) => c + 1)}>
        Unrelated re-render ({clicks})
      </button>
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
```

2. In the staking type page, replace the plain stake list from Task 11 with `<StakeHistory stakes={stakes} />`. The page stays a server component and passes the data down.
3. Add a few stakes, then click **Unrelated re-render**. Neither “filtering” nor “render row” prints.
4. Change `handleSelect` to a plain arrow function without `useCallback`, and click the button again. Every row re-renders, because each render creates a new function and `memo` sees a changed prop. Put `useCallback` back.
5. Change the minimum amount. Now “filtering” prints, because an input of `useMemo` changed.

In `npm run dev`, logs may print twice because of React’s development checks. Count changes, not exact numbers.

Don’t wrap everything in these by default: each one costs memory and makes the code harder to read. Measure first, then add them where re-renders are actually slow. Projects that turn on the React Compiler get most of this done automatically, but you need to understand it manually first.

**Done when:** you can show, using the console, which clicks skip the filter and which skip the rows, and explain why removing `useCallback` breaks `memo`.

## Bonus challenge (optional): instant updates with `useOptimistic`

After Task 11, a new stake only shows once the server answers, about a second later. `useOptimistic` shows it immediately and rolls it back if the action fails, the way many apps show a “sending” message before it’s confirmed.

1. Move the form and the history list into one client component, so they can share state.
2. Call `const [optimisticStakes, addOptimistic] = useOptimistic(stakes, (current, newStake: Stake) => [...current, newStake]);`.
3. In the form’s action, call `addOptimistic(...)` with a temporary stake before awaiting the Server Action.
4. Render `optimisticStakes` instead of `stakes`, and show temporary items in grey.

**Done when:** a stake appears the moment you click, before the 1-second delay ends. Read the [`useOptimistic` docs](https://react.dev/reference/react/useOptimistic) if you get stuck.

## What comes after Session 3

Session 4 makes the app safe to change and puts it online.

1. **Session 4: Testing and deployment.** Component tests for `StakeForm` and `StakeHistory` with Vitest and React Testing Library. Testing the Server Action and the Route Handler. Deploying to Vercel with environment variables, and checking that caching and streaming behave the same in production.
2. **Later, if useful:** a real database in place of the in-memory store, authentication, and route groups and parallel routes for a dashboard layout.

The order can change after Session 3. If Server Actions still feel new, Session 4 opens with another round of form exercises.

## After the session

Session 3 is done when every task below is committed and you can answer the review questions without notes.

### Checklist

- [ ] Task 9: price streamed with `Suspense`, fetch cached for 60 seconds
- [ ] Task 10: `error.tsx` with a working **Try again**
- [ ] Task 11: stake form saving through a Server Action, with pending and error states
- [ ] Task 12: `GET /api/stakes`, plus `POST` from step 4
- [ ] Task 13: `StakeHistory` with `useMemo`, `useCallback` and `memo`
- [ ] One commit per task on `main`, pushed to GitHub

### Review questions

1. What does `Suspense` do that `loading.tsx` can’t?
2. Why must `error.tsx` be a client component, and why does production hide the error message?
3. What does `revalidatePath` do after a Server Action, and what happens without it?
4. Why can `useFormStatus` only be used in a component inside the `<form>`?
5. You need stake data in a mobile app. Server Action or Route Handler, and why?
6. When is adding `useMemo` a bad idea?

### Prep for Session 4

- Read the Next.js guide on [testing with Vitest](https://nextjs.org/docs/app/guides/testing/vitest) once.
- Make a free [Vercel](https://vercel.com) account and connect it to GitHub.

If you’re stuck for more than 20 minutes on any task, message me.
