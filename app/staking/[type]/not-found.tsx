import { Metadata } from "next";
import Image from "next/image";
import Link from "next/dist/client/link";


export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Page Not Found",
  }
}
export default function Notfound() {

  return (
    <div className="flex flex-col flex-1 items-center justify-start font-sans dark:bg-black">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-start text-center p-16 dark:bg-black sm:items-start">
        <Image
                                className="dark:invert  max-auto w-auto"
                                src="/404.svg"
                                alt="Next.js logo"
                                width={100}
                                height={20}
                                priority
                                />
        <h1 className="text-center w-full font-bold text-4xl">Staking Type Not Found</h1>
        <p className="text-center w-full font-semibold text-2xl">The staking type you are looking for does not exist.</p>
        <Link href="/staking" className="mt-4 mx-auto font-semibold text-white underline">Back to Staking</Link>
      </main>
    </div>
  );
}