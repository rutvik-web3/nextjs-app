"use client";

import { useWallet } from "../context/WalletContext";

// export default function WalletButton({ wallet, connect, disconnect }: { wallet: string, connect: () => void, disconnect: () => void }) {
export default function WalletButton() {
    const walletContext = useWallet();
    // console.log("walletContext =", walletContext);
    return (
        <div>
            {walletContext.address ? (
                <button onClick={walletContext.disconnect} className="bg-red-500 text-white p-2 rounded">Disconnect Wallet</button>
            ) : (
                <button onClick={() => walletContext.connect('0xabcd1234567890')} className="bg-green-500 text-white p-2 rounded">Connect Wallet</button>
            )}
        </div>
    );
}