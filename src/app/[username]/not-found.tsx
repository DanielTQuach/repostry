import Link from "next/link";

export default function ShareNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-4 px-6 py-16">
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
        GitHub user not found
      </h1>
      <p className="text-zinc-600 dark:text-zinc-400">
        That shared link does not match a GitHub user.
      </p>
      <Link
        href="/"
        className="text-sm font-medium text-zinc-950 underline-offset-2 hover:underline dark:text-zinc-50"
      >
        Back to repostry
      </Link>
    </main>
  );
}
