# Next.js Practice Tasks: Session 1 Review + Hooks Prep

Dec 8, 2026 · @Rutvik Ghaskata

Five short exercises on our staking app, whose code is on GitHub at [rutvik-web3/nextjs-app](https://github.com/rutvik-web3/nextjs-app). Three are for today, one is an optional bonus, and we'll do the last two together tomorrow. Each task explains the idea in AngularJS terms first, then gives the steps.

## Next.js in AngularJS terms

Most Next.js ideas have an AngularJS equivalent you already know. There are two big differences. Folders replace the routing config, and components run on the server unless you say otherwise.

| Idea | In AngularJS | In Next.js | In our app |
| --- | --- | --- | --- |
| A page | Template + controller registered in `$routeProvider` | A `page.tsx` file. Its folder name is the URL | [`app/about/page.tsx`](https://github.com/rutvik-web3/nextjs-app/blob/main/app/about/page.tsx) is `/about` |
| Routing setup | One config file listing every route | No config. The folder structure is the routing | [`app/staking/`](https://github.com/rutvik-web3/nextjs-app/tree/main/app/staking) is `/staking` |
| URL parameter | `/staking/:type`, read with `$routeParams.type` | A folder named `[type]`, read with `await params` | [`app/staking/[type]/page.tsx`](https://github.com/rutvik-web3/nextjs-app/blob/main/app/staking/%5Btype%5D/page.tsx) |
| Query string | `$location.search().wallet` | `await searchParams` | `/staking/eth?wallet=0xabc` |
| Shared shell | `index.html` with `<div ng-view>` | `layout.tsx`, which renders `{children}` | [`app/layout.tsx`](https://github.com/rutvik-web3/nextjs-app/blob/main/app/layout.tsx) |
| Page title | Set `document.title` by hand | `export const metadata`, or `generateMetadata` for dynamic titles | [`app/staking/[type]/page.tsx`](https://github.com/rutvik-web3/nextjs-app/blob/main/app/staking/%5Btype%5D/page.tsx) |
| Template syntax | `{{ wallet }}`, `ng-if`, `ng-repeat` | JSX: `{wallet}`, `{isOk && <p>Hi</p>}`, `list.map(...)` | Every `page.tsx` |
| Where code runs | Always in the browser | On the server by default. Add `"use client"` for clicks and state | All our pages run on the server so far |

## Before you start

Get the app running on your machine first, and keep it running while you work. Every save reloads the page by itself. You need Node.js 20.9 or later (check with `node -v`).

1. Clone the repo, install, and start the app:

   ```bash
   git clone https://github.com/rutvik-web3/nextjs-app.git
   cd nextjs-app
   npm install
   npm run dev
   ```
2. Open `http://localhost:3000`, then try `/about`, `/staking` and `/staking/eth?wallet=0xabc`.
3. Change the heading text in `app/about/page.tsx` and save. The browser updates without a refresh.

This is how the folders map to URLs:

```text
app/
  layout.tsx          shell around every page
  page.tsx            /
  about/page.tsx      /about
  staking/
    layout.tsx        shell around all staking pages
    page.tsx          /staking
    [type]/page.tsx   /staking/eth, /staking/sol, ...
```

To share your work (I'll add you as a collaborator on the repo so you can push):

1. Before Task 1, create your own branch: `git checkout -b exercises`.
2. After each task, save it as a commit: `git add .` then `git commit -m "Task 1: fix staking layout"`.
3. When today's tasks are done, run `git push -u origin exercises`. Then open a pull request into `main` on GitHub and send me the link.

If you're stuck for more than 20 minutes, message me.

## Today's exercises

Do these three in order. Each one builds on the one before, and together they take about an hour.

### Task 1: Fix the staking section so the app builds (about 15 min)

Only `app/layout.tsx` may contain `<html>` and `<body>`, the same way an AngularJS app has only one `index.html`. Our staking layout adds them a second time, and the production build fails.

1. Run `npm run build` and read the red error. Fixing it is the task.
2. In `app/staking/layout.tsx`, keep the `metadata` at the top and replace the function with:

   ```tsx
   export default function StakingLayout({ children }: LayoutProps<"/staking">) {
     return <section>{children}</section>;
   }
   ```
3. Create `app/staking/[type]/loading.tsx`. Next.js shows it while the page waits for the URL data:

   ```tsx
   export default function Loading() {
     return <p>Loading...</p>;
   }
   ```
4. Delete the first line of `app/staking/page.tsx`, the misspelled `"use clint"`.
5. Run `npm run build` again.

**Done when:** the build finishes with no errors.

### Task 2: Add a navigation bar (about 20 min)

In AngularJS you link with `<a href="#!/about">`. In Next.js you use `<Link>`, which switches pages without reloading the browser.

1. Create `app/components/Navbar.tsx`:

   ```tsx
   import Link from "next/link";
   
   export default function Navbar() {
     return (
       <nav className="flex gap-4 p-4 border-b">
         <Link href="/">Home</Link>
         {/* add more links here */}
       </nav>
     );
   }
   ```
2. Add links to `/about`, `/staking` and `/staking/eth?wallet=0xabc`.
3. In `app/layout.tsx`, import `Navbar` and put `<Navbar />` just above `{children}`.

**Done when:** the bar shows on every page, and clicking a link does not reload the page.

### Task 3: Make the staking page smarter (about 30 min)

In AngularJS you would check `$routeParams` in a controller and redirect bad values. In Next.js you check `params` inside the page and call `notFound()`.

1. In `app/staking/[type]/page.tsx`, add the allowed types above the component: `const STAKING_TYPES = ["eth", "sol", "matic"];`
2. After reading `type`, show the 404 page for any other value:

   ```tsx
   import { notFound } from "next/navigation";
   
   if (!STAKING_TYPES.includes(type)) {
     notFound();
   }
   ```
3. Create `app/staking/[type]/not-found.tsx` with a friendly message and a `<Link>` back to `/staking`.
4. When the URL has no `?wallet=`, show "No wallet connected" instead of a blank (hint: `{wallet ?? "No wallet connected"}`). Fix `generateMetadata` the same way, so the tab title never says "undefined".

**Done when:** `/staking/btc` shows your not-found page, and `/staking/eth` shows "No wallet connected".

## Bonus challenge (optional): show a live token price

In AngularJS you would inject `$http` into a controller and wait for the promise. In Next.js the page itself can be `async` and simply `await` the data. You don't need a service, and Task 1's `loading.tsx` already covers the wait.

1. In `app/staking/[type]/page.tsx`, add the coin IDs and a fetch function above the component:

   ```tsx
   const COINS: Record<string, string> = {
     eth: "ethereum",
     sol: "solana",
     matic: "matic-network",
   };
   
   async function getPrice(coinId: string) {
     const res = await fetch(
       `https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=usd`
     );
     const data = await res.json();
     return data[coinId].usd;
   }
   ```
2. Inside the page, after the `notFound()` check, add `const price = await getPrice(COINS[type]);` and show `<p>Price: {price} USD</p>`.
3. Open the browser's Network tab and reload. The request to the price API is not there. Work out why.

**Done when:** `/staking/eth` shows the live ETH price, and you can explain where the fetch ran. The free API limits requests per minute, so if it fails, wait a minute and retry.

## Tomorrow's exercises (we'll do these together)

Tomorrow we cover React hooks and the component lifecycle. There's no need to start these early. Read them once so the ideas aren't new.

### Task 4: A stake counter with `useState` and `useEffect`

| AngularJS | React |
| --- | --- |
| `$scope.amount = 0` | `const [amount, setAmount] = useState(0)` |
| `ng-click="amount = amount + 1"` | `onClick={() => setAmount(amount + 1)}` |
| `$onInit` and `$onDestroy` | `useEffect`, and the function it returns |

1. Create `app/components/StakeCounter.tsx`:

   ```tsx
   "use client";
   
   import { useEffect, useState } from "react";
   
   export default function StakeCounter() {
     const [amount, setAmount] = useState(0);
   
     useEffect(() => {
       console.log("Counter shown (like $onInit)");
       return () => console.log("Counter removed (like $onDestroy)");
     }, []);
   
     return (
       <div className="flex gap-2 items-center">
         <button onClick={() => setAmount(amount - 1)}>-</button>
         <span>{amount}</span>
         <button onClick={() => setAmount(amount + 1)}>+</button>
       </div>
     );
   }
   ```
2. Add `<StakeCounter />` to the staking type page.
3. Open the browser console, click the buttons, then leave the page and come back using the Navbar. Watch when each message appears.
4. Remove `"use client"` and read the error.

**Done when:** you can answer three questions. Why does a button need `"use client"`? When does each message print? Why does "Counter shown" print twice in `npm run dev`?

### Task 5: Your first custom hook

In AngularJS, a service holds logic that many controllers reuse. In React, a custom hook does that job: a function whose name starts with `use`. The big difference is that every component calling the hook gets its own copy of the state, while a service is shared.

1. Create `app/hooks/useCounter.ts`:

   ```ts
   import { useState } from "react";
   
   export function useCounter(initial = 0) {
     const [count, setCount] = useState(initial);
     const increment = () => setCount(count + 1);
     const decrement = () => setCount(count - 1);
     return { count, increment, decrement };
   }
   ```
2. In `StakeCounter`, replace the `useState` line with `const { count, increment, decrement } = useCounter();`, then update the buttons and the number to use those three names.
3. Put two `<StakeCounter />` on the page and click only one of them.

**Done when:** each counter keeps its own number, and you can explain how that differs from an AngularJS service.
