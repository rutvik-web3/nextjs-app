"use client";

import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";


export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Page Not Found",
  }
}

export default function StakingError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {

  return (
    <div className="flex flex-col flex-1 items-center justify-start font-sans">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-start text-center p-16 sm:items-start">
        <Image
          className=" max-auto w-auto"
          src="/error.svg"
          alt="Error logo"
          width={100}
          height={20}
          priority
          />
        <h1 className="text-center w-full font-bold text-4xl">This is Nextjs Error page</h1>
        <p className="text-center w-full font-semibold text-2xl">The page/data you are looking for does not exist. {error.message}</p>
        <button className="mt-4 mx-auto font-semibold bg-foreground text-white p-2 rounded cursor-pointer" onClick={() => reset()}>Try again</button>
        <Link href="/staking" className="mt-4 mx-auto font-semibold text-red-500 underline">Back to Staking</Link>
      </main>
    </div>
  );
}