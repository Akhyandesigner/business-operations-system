
import LoginForm from "./login-form";
import CopyrightYear from "./copyright-year";
import { Suspense } from "react";

export const metadata = {
  title: "Sign In | Madadi Business Operations",
  description: "Secure access to Madadi business operations.",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-100 px-5 py-12">
      <div className="w-full max-w-md">

        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-700 text-2xl font-bold text-white shadow-lg">
            M
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            Madadi
          </h1>

          <p className="mt-2 text-sm text-zinc-500">
            Building Materials & Manufacturing
          </p>
        </div>

        <section className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
          <div className="mb-7">
            <h2 className="text-xl font-semibold text-zinc-900">
              Welcome back
            </h2>

            <p className="mt-2 text-sm text-zinc-500">
              Sign in to access your business operations.
            </p>
          </div>

          <LoginForm />

          <div className="mt-7 border-t border-zinc-100 pt-5 text-center">
            <p className="text-xs text-zinc-400">
              Secure business access · Authorized users only
            </p>
          </div>
        </section>

        <Suspense>
          <CopyrightYear />
        </Suspense>
       

      </div>
    </main>
  );
}
