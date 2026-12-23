# Session 4: React and Next.js interview prep

Dec 23, 2026 @Rutvik Ghaskata

Session 4 turns what you’ve built into interview answers. Each task is a problem that comes up often in React and Next.js interviews, either as a machine-coding round (“build this in 45 minutes”) or as a “why does this happen” question. We still build everything in the staking app ([rutvik-web3/nextjs-app](https://github.com/rutvik-web3/nextjs-app)), so you can show real code when an interviewer asks.

## Covered so far

Sessions 1 to 3 are done, and every task is in `main`.

| Session | Topics | Tasks |
| --- | --- | --- |
| Session 1: Next.js basics | Folder routing, `page.tsx` and `layout.tsx`, dynamic routes, `params` and `searchParams`, `metadata`, `<Link>`, `notFound()`, `loading.tsx`, server-side fetch | Tasks 1 to 3 + bonus |
| Session 2: React hooks | Server vs client components, `useState`, `useEffect` and cleanup, `useRef`, controlled inputs, `useContext`, custom hooks, rules of hooks | Tasks 4 to 8 |
| Session 3: Advanced React and Next.js | `Suspense` streaming, `error.tsx`, Server Actions with `useActionState` and `useFormStatus`, Route Handlers, `revalidate` caching, `useMemo`, `useCallback`, `memo`, `useOptimistic` | Tasks 9 to 13 + bonus |

Session 4 adds no new basics. It covers the patterns interviewers test most: debouncing, race conditions, reducers, portals, infinite scroll, rendering strategies, hydration and context performance.

## Before the session

Check these before we begin:

- [ ] Tasks 9 to 13 from Session 3 are done and pushed to `main`
- [ ] Your local copy is up to date: `git checkout main`, then `git pull`
- [ ] `npm run build` finishes with no errors
- [ ] The app is running with `npm run dev`, with the browser console and Network tab open
- [ ] You can explain each Session 3 task in two sentences, out loud. Interviews test explaining as much as coding.

New files in this session:

```text
app/
  hooks/
    useDebounce.ts        Task 14
  components/
    TokenSearch.tsx       Task 14
    stakeReducer.ts       Task 15
    Modal.tsx             Task 15
    StakeFlow.tsx         Task 15
    InfiniteStakes.tsx    Task 16
  context/
    WalletContext.tsx     rewritten in Task 18
  lib/stakes.ts           seeded with sample data (Task 16)
  api/stakes/route.ts     adds paging (Task 16)
```

If you’re stuck for more than 20 minutes, message me.

## What we cover in Session 4

The session runs about 3 hours: five tasks, then a mock interview. The timed machine-coding round is homework.

| Time | Task | Interview topic it trains |
| --- | --- | --- |
| 35 min | Task 14: Debounced token search | Debounce as a custom hook, race conditions, `AbortController`, effect cleanup |
| 35 min | Task 15: Stake flow with `useReducer` and a modal | State machines, `useReducer` vs `useState`, portals, closing on Escape |
| 35 min | Task 16: Infinite scroll | Paginated APIs, `IntersectionObserver`, stale closures, duplicate requests in Strict Mode |
| 30 min | Task 17: Rendering strategies and hydration | Static vs dynamic rendering, `generateStaticParams`, reading the build output, hydration errors |
| 25 min | Task 18: Fast context | Why context re-renders every consumer, splitting state from actions |
| 20 min | Mock interview | 10 questions from the question bank, answered out loud |

### How to answer in an interview

For every task, practise saying these four things in under two minutes:

1. **The problem:** what goes wrong without the pattern (for example, “every keystroke sends a request”).
2. **The fix:** the pattern’s name and the one or two lines that matter.
3. **The trade-off:** what it costs (for example, “a 400 ms delay before results appear”).
4. **Where you used it:** “In my staking app, the token search...”. Real code beats a textbook answer.

## Task 14: Debounced token search (about 35 min)

This is one of the most common machine-coding questions: “build a search box that calls an API”. A naive version sends a request on every keystroke, and slow responses can arrive out of order and show results for an old query. The fix has two parts: debounce the input, and cancel the previous request.

1. Create `app/hooks/useDebounce.ts`. It returns the value only after it has stopped changing for `delay` ms:

```ts
import { useEffect, useState } from "react";

export function useDebounce<T>(value: T, delay = 400): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
}
```

2. Create `app/components/TokenSearch.tsx`. The cleanup function aborts the previous request whenever the query changes:

```tsx
"use client";

import { useEffect, useState } from "react";
import { useDebounce } from "../hooks/useDebounce";

type Coin = { id: string; name: string; symbol: string };

export default function TokenSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Coin[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const debouncedQuery = useDebounce(query.trim(), 400);
  const tooShort = debouncedQuery.length < 2;

  useEffect(() => {
    if (tooShort) return;
    const controller = new AbortController();
    setStatus("loading");

    fetch(
      `https://api.coingecko.com/api/v3/search?query=${encodeURIComponent(debouncedQuery)}`,
      { signal: controller.signal }
    )
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setResults(data.coins.slice(0, 8));
        setStatus("idle");
      })
      .catch((err) => {
        if (err.name !== "AbortError") setStatus("error");
      });

    return () => controller.abort();
  }, [debouncedQuery, tooShort]);

  return (
    <div className="flex flex-col gap-2">
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search tokens"
        className="border p-1"
      />
      {status === "loading" && <p>Searching...</p>}
      {status === "error" && <p>Search failed. Try again.</p>}
      {!tooShort && (
        <ul>
          {results.map((coin) => (
            <li key={coin.id}>
              {coin.name} ({coin.symbol})
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

3. Add `<TokenSearch />` to `app/staking/page.tsx`. Type “ethereum” quickly and count the requests in the Network tab: there should be one.
4. Set `delay` to `0`, set the Network tab’s throttling to “Slow 4G”, and type quickly. Watch earlier requests show as cancelled. Then put `400` back.
5. Interview extension: add keyboard navigation. Track a `highlighted` index in state; ArrowDown and ArrowUp move it, Enter selects that result, and Escape clears the list. Use `aria-activedescendant` on the input so screen readers follow along.

**Done when:** fast typing sends one request, older requests are cancelled, and you can explain debounce vs throttle and why `AbortController` prevents wrong results.

## Task 15: Stake flow with `useReducer` and a modal (about 35 min)

Interviewers like this one because several `useState` flags (`isOpen`, `isLoading`, `error`, `success`) can drift into impossible combinations, such as loading and showing an error at once. A reducer with one `status` field makes each state explicit, and each action is only allowed from certain states. This is a small state machine.

1. Create `app/components/stakeReducer.ts`:

```ts
export type StakeFlowState =
  | { status: "idle" }
  | { status: "confirming"; amount: number }
  | { status: "submitting"; amount: number }
  | { status: "success"; amount: number }
  | { status: "error"; amount: number; message: string };

export type StakeFlowAction =
  | { type: "REQUEST"; amount: number }
  | { type: "CANCEL" }
  | { type: "CONFIRM" }
  | { type: "RESOLVE" }
  | { type: "REJECT"; message: string }
  | { type: "RESET" };

export function stakeReducer(
  state: StakeFlowState,
  action: StakeFlowAction
): StakeFlowState {
  switch (action.type) {
    case "REQUEST":
      return state.status === "idle"
        ? { status: "confirming", amount: action.amount }
        : state;
    case "CANCEL":
      return state.status === "confirming" ? { status: "idle" } : state;
    case "CONFIRM":
      return state.status === "confirming"
        ? { status: "submitting", amount: state.amount }
        : state;
    case "RESOLVE":
      return state.status === "submitting"
        ? { status: "success", amount: state.amount }
        : state;
    case "REJECT":
      return state.status === "submitting"
        ? { status: "error", amount: state.amount, message: action.message }
        : state;
    case "RESET":
      return { status: "idle" };
  }
}
```

2. Create `app/components/Modal.tsx`. `createPortal` renders it into `document.body`, outside the page’s layout, so no parent’s `overflow` or `z-index` can clip it:

```tsx
"use client";

import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";

export default function Modal({
  children,
  onClose,
}: {
  children: ReactNode;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="bg-white p-4 rounded"
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>,
    document.body
  );
}
```

3. Create `app/components/StakeFlow.tsx`. A Server Action can also be called straight from a click handler, not only from a form:

```tsx
"use client";

import { useReducer, useState } from "react";
import Modal from "./Modal";
import { stakeReducer } from "./stakeReducer";
import { stake } from "../staking/actions";

export default function StakeFlow({ type }: { type: string }) {
  const [state, dispatch] = useReducer(stakeReducer, { status: "idle" });
  const [input, setInput] = useState("");

  async function confirm() {
    if (state.status !== "confirming") return;
    dispatch({ type: "CONFIRM" });

    const formData = new FormData();
    formData.set("type", type);
    formData.set("amount", String(state.amount));
    const result = await stake({ error: null, success: null }, formData);

    if (result.error) dispatch({ type: "REJECT", message: result.error });
    else dispatch({ type: "RESOLVE" });
  }

  return (
    <div className="flex flex-col gap-2">
      <input
        type="number"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        className="border p-1"
      />
      <button
        onClick={() => dispatch({ type: "REQUEST", amount: Number(input) })}
        disabled={state.status !== "idle"}
      >
        Review stake
      </button>

      {state.status === "success" && (
        <p>
          Staked {state.amount}.{" "}
          <button onClick={() => dispatch({ type: "RESET" })}>Stake again</button>
        </p>
      )}
      {state.status === "error" && (
        <p>
          {state.message}{" "}
          <button onClick={() => dispatch({ type: "RESET" })}>OK</button>
        </p>
      )}

      {(state.status === "confirming" || state.status === "submitting") && (
        <Modal onClose={() => dispatch({ type: "CANCEL" })}>
          <p>
            Stake {state.amount} {type.toUpperCase()}?
          </p>
          <button onClick={confirm} disabled={state.status === "submitting"}>
            {state.status === "submitting" ? "Staking..." : "Confirm"}
          </button>
          <button
            onClick={() => dispatch({ type: "CANCEL" })}
            disabled={state.status === "submitting"}
          >
            Cancel
          </button>
        </Modal>
      )}
    </div>
  );
}
```

4. Add `<StakeFlow type={type} />` to the staking type page. Try 0 to reach the error state, and press Escape while the modal is open.
5. Press Escape while it says “Staking...”. Nothing happens, because the reducer ignores `CANCEL` unless the status is `confirming`. That rule lives in one place, not in every button.

**Done when:** every state can be reached, Escape and clicking outside close the modal only while confirming, and you can explain when `useReducer` beats several `useState` calls and why modals use portals.

## Task 16: Infinite scroll for the stake history (about 35 min)

“Build an infinitely scrolling list” is another classic round. It tests a paginated API, `IntersectionObserver`, `useRef`, effect cleanup, and one subtle bug: a guard kept in state can let the same page load twice.

1. Seed sample data. Add this to the bottom of `app/lib/stakes.ts`, after the functions:

```ts
if (stakes.length === 0) {
  const types = ["eth", "sol", "matic"];
  for (let i = 0; i < 95; i++) {
    addStake(types[i % 3], Math.round(Math.random() * 1000) / 100);
  }
}
```

2. Add paging to `GET` in `app/api/stakes/route.ts` (keep your `POST` from Task 12):

```ts
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") ?? undefined;
  const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
  const limit = Math.min(50, Number(searchParams.get("limit") ?? "10"));

  const all = getStakes(type);
  const start = (page - 1) * limit;
  const items = all.slice(start, start + limit);
  const nextPage = start + limit < all.length ? page + 1 : null;

  return Response.json({ items, nextPage });
}
```

3. Create `app/components/InfiniteStakes.tsx`. A hidden `div` at the end of the list is the sentinel: when it scrolls into view, the next page loads.

```tsx
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Stake } from "../lib/stakes";

export default function InfiniteStakes() {
  const [items, setItems] = useState<Stake[]>([]);
  const [nextPage, setNextPage] = useState<number | null>(1);
  const [loading, setLoading] = useState(false);
  const loadingRef = useRef(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const loadMore = useCallback(async () => {
    if (loadingRef.current || nextPage === null) return;
    loadingRef.current = true;
    setLoading(true);

    const res = await fetch(`/api/stakes?page=${nextPage}&limit=10`);
    const data: { items: Stake[]; nextPage: number | null } = await res.json();

    setItems((prev) => [...prev, ...data.items]);
    setNextPage(data.nextPage);
    loadingRef.current = false;
    setLoading(false);
  }, [nextPage]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { rootMargin: "200px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore]);

  return (
    <div>
      <ul>
        {items.map((s) => (
          <li key={s.id} className="py-2 border-b">
            #{s.id}: {s.amount} {s.type.toUpperCase()}
          </li>
        ))}
      </ul>
      {loading && <p>Loading more...</p>}
      {nextPage === null && <p>No more stakes.</p>}
      <div ref={sentinelRef} />
    </div>
  );
}
```

4. Create `app/staking/history/page.tsx` that renders `<InfiniteStakes />`, and add it to the navbar. Scroll down and watch the requests in the Network tab: `page=1`, `page=2` and so on, up to `page=10`.
5. Now break it on purpose. Add a test button: `<button onClick={() => { loadMore(); loadMore(); }}>Load twice</button>`. With the ref, it loads one page. Then delete `loadingRef` and guard with the state instead (`if (loading || nextPage === null) return;`, with `loading` added to the `useCallback` dependencies). Click again: the same page loads twice and React warns about duplicate keys. Both calls ran in the same closure, where `loading` was still `false`; a state update only shows on the next render, while a ref changes at once. Put the ref back and remove the button.

**Done when:** scrolling loads 10 stakes at a time until “No more stakes.”, no page loads twice, and you can explain why a ref fixed the duplicate request when state didn’t.

## Task 17: Rendering strategies and hydration (about 30 min)

Almost every Next.js interview asks some version of “SSR, SSG or ISR, and when?”. In the App Router you don’t pick a mode by name: Next.js decides per route from what the page uses. `npm run build` prints the decision.

| Build symbol | Meaning | What causes it |
| --- | --- | --- |
| ○ Static | HTML built once, at build time | No dynamic data at all |
| ● SSG | Static, with one page per value from `generateStaticParams` | A dynamic route listing its params in advance |
| ƒ Dynamic | Rendered on the server for each request | Reading `searchParams`, `cookies()`, `headers()`, or uncached data |

A page that is static but uses `revalidate` is what older docs call ISR: served from the cache and rebuilt in the background after the time limit.

1. Run `npm run build` and copy the route table into your notes. Find which symbol each route got.
2. In `app/staking/[type]/page.tsx`, list the allowed types in advance, and block any other value before the page even runs:

```tsx
export function generateStaticParams() {
  return [{ type: "eth" }, { type: "sol" }, { type: "matic" }];
}

export const dynamicParams = false;
```

3. Build again. `/staking/[type]` is probably still ƒ. Find out why: the page reads `searchParams` for the wallet. Comment out every use of `searchParams` and build once more to see the change, then restore it. Explaining this is a strong interview answer.
4. Now cause a hydration error. In `StakeHistory` (Task 13), add `<p>Rendered at {new Date().toLocaleTimeString()}</p>` and reload in `npm run dev`. The server’s HTML and the browser’s first render show different seconds, so React reports a mismatch.
5. Fix it in two ways and compare. First, move the time into a server component, so it renders only once. Second, keep it in the client component but set it in `useEffect`, so it only appears after hydration:

```tsx
const [time, setTime] = useState<string | null>(null);
useEffect(() => setTime(new Date().toLocaleTimeString()), []);
// render: {time && <p>Rendered at {time}</p>}
```

**Done when:** you can read the build table, explain why the staking type page is dynamic, and name three common causes of hydration errors (dates and times, `Math.random()`, and `window` or `localStorage` read during render).

## Task 18: Make context fast (about 25 min)

“Why does my whole app re-render when context changes?” comes up in nearly every senior-leaning React interview. The provider from Task 8 builds a new `value` object on every render, so every `useWallet()` consumer re-renders, even components that only call `connect`. The fix is to keep stable values stable, and to split what changes from what doesn’t.

1. Add `console.log("render WalletButton")` to `WalletButton` and `console.log("render StakeForm")` to `StakeForm`. Connect and disconnect a few times, and note which components log.
2. Rewrite `app/context/WalletContext.tsx` with two contexts, one for the address and one for the actions. The actions object is created once with `useMemo`, so its consumers never re-render because of it:

```tsx
"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

type WalletActions = {
  connect: (address: string) => void;
  disconnect: () => void;
};

const AddressContext = createContext<string | null | undefined>(undefined);
const ActionsContext = createContext<WalletActions | null>(null);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);

  const actions = useMemo<WalletActions>(
    () => ({
      connect: (next) => setAddress(next),
      disconnect: () => setAddress(null),
    }),
    []
  );

  return (
    <ActionsContext.Provider value={actions}>
      <AddressContext.Provider value={address}>{children}</AddressContext.Provider>
    </ActionsContext.Provider>
  );
}

export function useWalletAddress() {
  const address = useContext(AddressContext);
  if (address === undefined) throw new Error("Use inside WalletProvider");
  return address;
}

export function useWalletActions() {
  const actions = useContext(ActionsContext);
  if (!actions) throw new Error("Use inside WalletProvider");
  return actions;
}

// Kept so existing components still work
export function useWallet() {
  return { address: useWalletAddress(), ...useWalletActions() };
}
```

3. Create a small `ConnectDemoButton` that uses only `useWalletActions()` and calls `connect("0xdemo")`. Add a `console.log` to it, then connect and disconnect. It does not log, because the actions context never changes.
4. Interview follow-up: when is context the wrong tool? Explain that it suits rarely-changing, widely-read values (theme, user, locale). For state that changes often and is read in many places, a store with selectors, such as Zustand or Redux Toolkit, only re-renders the components whose slice changed.

**Done when:** a component that only needs the actions no longer re-renders on connect, and you can explain the two fixes (memoized value, split contexts) and when to use a store instead.

## Homework: timed machine-coding round (45 min)

Real interviews give a blank project and a clock. Do this alone, without looking at the app’s code or the internet, then send me the repo link.

**The brief:** build a token watchlist page at `/watchlist`.

- A search box that suggests tokens as you type (debounced, at most 1 request per pause)
- Clicking a suggestion adds it to a watchlist below; no duplicates
- Each watchlist row shows the token’s USD price and a remove button
- The watchlist survives a page reload (`localStorage`, read without causing a hydration error)
- Loading and error states for both the search and the prices

**How I’ll review it,** the same way interviewers do:

| Area | What I look for |
| --- | --- |
| Works | Every point in the brief, with no console errors |
| Structure | Small components, a custom hook for reusable logic, no duplicated fetch code |
| State | No impossible states, no derived values stored in state |
| Edge cases | Empty input, API failure, rate-limit error, fast typing |
| Explaining | A 2-minute walkthrough of your choices and what you’d do with more time |

Stop at 45 minutes even if it’s unfinished. Finishing the core cleanly scores better than rushing every feature.

## Interview question bank

Answer each question out loud before opening it. In the mock interview, I’ll pick 10 at random. Each answer here is the short version; in an interview, add an example from the staking app.

### React

- 1\. What happens between calling setState and the screen changing?

  React schedules a re-render. In the render phase it calls the component function again and compares the new output with the previous one (reconciliation). In the commit phase it applies only the differences to the DOM, then runs effects. Several updates in the same event are batched into one render.
- 2\. Why do list items need a key, and why is the array index a bad key?

  Keys tell React which item is which between renders. With index keys, inserting or removing an item shifts every index, so React reuses the wrong component and its state, such as text typed in an input. Use a stable ID from the data.
- 3\. Controlled vs uncontrolled inputs?

  A controlled input’s value lives in React state (`value` plus `onChange`), so React is the single source of truth. An uncontrolled input keeps its own value in the DOM, read with a ref or from `FormData` on submit. The Task 11 stake form is uncontrolled; the Task 14 search box is controlled.
- 4\. What is a stale closure, and how do you fix one?

  A function created during one render keeps that render’s values, so an interval or handler can read an old state. Fixes: a functional update (`setCount((c) => c + 1)`), correct effect dependencies, or a ref for values that must always be current, as in Task 16.
- 5\. useEffect vs useLayoutEffect?

  `useEffect` runs after the browser paints, so it doesn’t block the screen. `useLayoutEffect` runs after the DOM updates but before paint, for measuring layout and adjusting it without a visible flicker. Default to `useEffect`.
- 6\. useMemo vs useCallback vs memo?

  `useMemo` caches a computed value; `useCallback` caches a function; `memo` skips re-rendering a component when its props are unchanged. `useCallback` only helps when the function goes to a memoized child or an effect’s dependency list (Task 13).
- 7\. Why can context hurt performance, and what are the fixes?

  Every consumer re-renders when the provider’s `value` changes, and an object literal is a new value on each render. Fixes: memoize the value, split fast-changing state from stable actions (Task 18), or use a store with selectors.
- 8\. What can't an error boundary catch?

  Errors in event handlers, in async code such as `setTimeout` or a promise you don’t render, and in the boundary itself. Catch those with `try`/`catch` and put the result in state.
- 9\. When is useReducer better than useState?

  When several values change together, the next state depends on the current one, or some transitions must be forbidden. The reducer keeps those rules in one pure, testable function (Task 15).
- 10\. Why use a portal for a modal?

  A portal renders the element into another DOM node, usually `document.body`, so parent `overflow: hidden` or `z-index` can’t clip it. React events still bubble through the React tree, not the DOM tree.

### Next.js

- 11\. Server components vs client components?

  Server components run only on the server, can `await` data directly, and send no JavaScript for themselves to the browser. Client components (`"use client"`) hydrate in the browser and can use state, effects and events. A client component can’t import a server component, but it can receive one as `children`.
- 12\. How do SSR, SSG and ISR map to the App Router?

  There is no switch. Next.js renders a route statically (SSG) unless it uses request data such as `searchParams` or `cookies()`, which makes it dynamic (SSR). Static data with `revalidate` is ISR. `npm run build` shows the result (Task 17).
- 13\. What is hydration, and what causes hydration errors?

  Hydration attaches React’s event handlers to HTML the server already sent. If the browser’s first render differs from the server HTML, React reports a mismatch. Common causes: dates and times, `Math.random()`, reading `window` or `localStorage` during render, and invalid HTML nesting such as a `<div>` inside a `<p>`.
- 14\. Server Action or Route Handler?

  Server Actions are for mutations from your own UI: forms and buttons, with no API code. Route Handlers are public HTTP endpoints for anything else: mobile apps, webhooks, other services, `curl`.
- 15\. revalidatePath vs revalidateTag vs time-based revalidation?

  Time-based (`revalidate: 60`) refreshes cached data after a fixed time. `revalidatePath` clears the cache for one route right after a change, as in Task 11. `revalidateTag` clears every fetch labelled with a tag, across many routes.
- 16\. loading.tsx vs Suspense, error.tsx vs global-error.tsx?

  `loading.tsx` wraps a whole route segment in `Suspense`; your own `Suspense` wraps just one part (Task 9). `error.tsx` catches errors in its segment below the layout; `global-error.tsx` catches errors in the root layout itself and must render its own `<html>` and `<body>`.
- 17\. How does Link make navigation fast?

  `<Link>` changes the page on the client without a full reload, keeps shared layouts mounted, and in production prefetches routes as their links scroll into view.
- 18\. Where would you check authentication in Next.js?

  Close to the data: in the server component, Server Action or Route Handler that reads or changes it. A request interceptor (`middleware.ts`, renamed `proxy.ts` in Next.js 16) is useful for fast redirects, but it shouldn’t be the only check.

## After the session

Session 4 is done when every task is committed, the homework round is sent, and you can answer the question bank out loud without notes.

### Checklist

- [ ] Task 14: debounced `TokenSearch` with cancelled requests, plus keyboard navigation
- [ ] Task 15: `StakeFlow` with the reducer and the portal modal
- [ ] Task 16: `/staking/history` with infinite scroll and no duplicate pages
- [ ] Task 17: build table notes, `generateStaticParams`, hydration error fixed two ways
- [ ] Task 18: split wallet contexts, with the actions-only component not re-rendering
- [ ] Homework: 45-minute watchlist round, repo link sent
- [ ] One commit per task on `main`, pushed to GitHub

### What comes after Session 4

1. **Session 5: Testing and deployment.** Component tests for `TokenSearch`, `StakeFlow` and the reducer with Vitest and React Testing Library, then deploying to Vercel. Testing questions come up in interviews too, so this finishes the prep.
2. **Session 6: Mock interviews.** Two full rounds: one machine-coding task and one round of questions on React and Next.js internals, with written feedback after each.

If you’re stuck for more than 20 minutes on any task, message me.
