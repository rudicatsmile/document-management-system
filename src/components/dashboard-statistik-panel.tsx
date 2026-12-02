import Link from "next/link";
import type { StatistikKriteriaItem, StatistikUnitItem } from "@/lib/types";

export function DashboardStatistikPanel({
  totalDokumen,
  statistikKriteria,
  statistikUnit,
}: {
  totalDokumen: number;
  statistikKriteria: StatistikKriteriaItem[];
  statistikUnit: StatistikUnitItem[];
}) {
  const pembagi = totalDokumen > 0 ? totalDokumen : 1;

  return (
    <div className="space-y-6">
      <section
        aria-labelledby="judul-distribusi-kriteria"
        className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)]"
      >
        <div className="border-b border-[var(--color-border)] px-5 py-4">
          <h2 id="judul-distribusi-kriteria" className="h3-card">
            Arsip per Kriteria
          </h2>
        </div>
        {statistikKriteria.length === 0 ? (
          <p className="px-5 py-6 text-sm text-[var(--color-text-muted)]">
            Belum ada dokumen yang dikelompokkan berdasarkan kriteria.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--color-border)]">
            {statistikKriteria.map((item) => {
              const persen = Math.min(
                100,
                Math.round((item.jumlahDokumen / pembagi) * 100),
              );
              return (
                <li key={item.kriteriaId}>
                  <Link
                    href={`/dokumen?kriteria=${item.kriteriaId}`}
                    className="block space-y-2 px-5 py-3 transition-colors duration-150 hover:bg-[var(--color-primary-50)]"
                  >
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="truncate font-medium text-[var(--color-text)]">
                        {item.kriteriaNama}
                      </span>
                      <span className="shrink-0 font-medium tabular-nums text-[var(--color-text-muted)]">
                        {item.jumlahDokumen}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-surface)]">
                      <div
                        className="h-full rounded-full bg-[var(--color-primary)]"
                        style={{ width: `${persen}%` }}
                      />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {statistikUnit.length > 0 && (
        <section
          aria-labelledby="judul-distribusi-unit"
          className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)]"
        >
          <div className="border-b border-[var(--color-border)] px-5 py-4">
            <h2 id="judul-distribusi-unit" className="h3-card">
              Arsip per Unit Kerja
            </h2>
          </div>
          <ul className="divide-y divide-[var(--color-border)]">
            {statistikUnit.map((item) => (
              <li
                key={item.unitId}
                className="flex items-center justify-between gap-3 px-5 py-3 text-sm"
              >
                <div className="min-w-0">
                  <span className="font-mono text-xs font-medium text-[var(--color-primary)]">
                    {item.unitKode}
                  </span>{" "}
                  <span className="text-[var(--color-text)]">
                    {item.unitNama}
                  </span>
                </div>
                <span className="shrink-0 font-medium tabular-nums text-[var(--color-text-muted)]">
                  {item.jumlahDokumen}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
