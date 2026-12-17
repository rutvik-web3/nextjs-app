"use client";

import Image from "next/image";
import React, { useState, useEffect } from "react";

export default function Home() {

  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount((currentCount) => currentCount + 1);
    }, []);

  return (
    <div className="flex flex-col flex-1 items-center justify-between p-24">
      <main className="flex w-full items-center justify-between sm:items-start">
        <div className="flex flex-col flex-1 items-start gap-6 text-start">
          <h1 className="font-semibold text-3xl leading-10 tracking-tight">
           We will learn React with Next.js and Tailwind CSS in this project. {count }
          </h1>
          <p className="max-w-md text-lg leading-8">
           All kinds of components will be created in this project. We will learn how to create a Navbar, Footer, and other components using React and Next.js. We will also learn how to use Tailwind CSS to style our components.
          </p>
          <button className="bg-button text-white px-4 py-2 rounded cursor-pointer hover:bg-light hover:text-black transition-colors duration-300">
            Get Started
          </button>
        </div>
        <div className="flex flex-col flex-1 justify-center">
           <Image
              className="h-100 w-auto"
              src="/landing.svg"
              alt="Vercel logomark"
              width={200}
              height={100}
            />
        </div>
      </main>
    </div>
  );
}

