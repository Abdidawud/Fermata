"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";

export function Logo() {
  const router = useRouter();
  return (
    <Image
      src="/images/fermata-logo.png"
      alt="Fermata Logo"
      width={40}
      height={40}
      className="h-10 w-10"
      priority
      onClick={() => router.push("/")}
    />
  );
}
