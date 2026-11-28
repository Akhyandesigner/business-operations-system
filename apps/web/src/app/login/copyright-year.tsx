
import { connection } from "next/server";

export default async function CopyrightYear() {
  await connection();

  return (
    <p className="mt-6 text-center text-xs text-zinc-400">
      © {new Date().getFullYear()} Madadi Building Materials & Manufacturing
    </p>
  );
}
