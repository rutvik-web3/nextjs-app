import Image from "next/image";
import Link from "next/link";
import WalletButton from "./WalletButton";

export default function Navbar() {
    return (
        <div className="bg-light p-4">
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
                    <div className="text-button font-semibold text-xl">With React</div>
                </div>
                <div className="flex items-center space-x-4 uppercase font-semibold">
                    <Link href="/" className="text-foreground hover:text-button">Home</Link>
                    <Link href="/about" className="text-foreground hover:text-button">About</Link>
                    <Link href="/staking" className="text-foreground hover:text-button">Staking</Link>
                    <Link href="/contact" className="text-foreground hover:text-button">Contact</Link>
                    <WalletButton/>
                </div>
            </div>
        </div>
    );
}