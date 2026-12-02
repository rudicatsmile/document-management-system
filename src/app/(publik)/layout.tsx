import { FolderArchive } from "lucide-react";

export default function PublikLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--color-surface)] px-4 py-8">
      <div className="mb-8 flex items-center gap-2.5">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] bg-[var(--color-primary-50)] text-[var(--color-primary)]">
          <FolderArchive className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
        </span>
        <span className="text-xl font-semibold tracking-tight text-[var(--color-text)]">
          Arsip Kantor
        </span>
      </div>
      <main className="w-full max-w-md">{children}</main>
    </div>
  );
}
