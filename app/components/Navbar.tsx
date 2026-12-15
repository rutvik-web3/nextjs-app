import Image from "next/image";
import Link from "next/link";

export default function Navbar() {
    return (
        <nav className="bg-gray-800 p-4">
            <div className="container mx-auto w-100% flex items-center justify-between">
                <div className="flex items-center justify-start  gap-4">
                    <Image
                        className="dark:invert h-5 w-auto"
                        src="/next.svg"
                        alt="Next.js logo"
                        width={20}
                        height={20}
                        priority
                        />
                    <div className="text-amber-500 font-semibold text-xl">With React</div>
                </div>
                <div className="space-x-4 uppercase">
                    <Link href="/" className="text-gray-300 hover:text-white">Home</Link>
                    <Link href="/about" className="text-gray-300 hover:text-white">About</Link>
                    <Link href="/staking" className="text-gray-300 hover:text-white">Staking</Link>
                    <Link href="/contact" className="text-gray-300 hover:text-white">Contact</Link>
                </div>
            </div>
        </nav>
    );
}