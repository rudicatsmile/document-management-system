import { redirect } from "next/navigation";
import { ambilPenggunaSesi } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function RootPage() {
  const pengguna = await ambilPenggunaSesi();
  if (pengguna) {
    redirect("/dashboard");
  }
  redirect("/login");
}
