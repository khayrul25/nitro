import Link from "next/link";

import { buttonClasses } from "@/components/ui/Button";
import { Wordmark } from "@/components/ui/Wordmark";

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-8 bg-spotlight px-6 text-center">
      <Link href="/" aria-label="Nitro home">
        <Wordmark className="h-5 w-auto" />
      </Link>
      <p className="font-display text-[clamp(6rem,22vw,16rem)] leading-none text-primary">
        404
      </p>
      <div className="space-y-2">
        <h1 className="font-display text-2xl uppercase sm:text-3xl">
          This page ran out of energy
        </h1>
        <p className="text-white/70">
          The page you are looking for does not exist or has moved.
        </p>
      </div>
      <Link href="/" className={buttonClasses()}>
        Back to the homepage
      </Link>
    </main>
  );
}
