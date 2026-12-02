"use client";

import Link from "next/link";
import { Download, Printer } from "lucide-react";
import { LabelQrCard } from "@/components/label-qr-card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { DokumenItem } from "@/lib/types";

export function LabelQrDialog({
  dokumen,
  tautanQr,
  terbuka,
  onOpenChange,
}: {
  dokumen: DokumenItem;
  tautanQr: string;
  terbuka: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={terbuka} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Label QR Arsip Fisik</DialogTitle>
          <DialogDescription>
            Tempelkan label ini pada map atau ordner fisik. Memindai QR akan
            mengarahkan ke halaman arsip dokumen ini (terlindungi login).
          </DialogDescription>
        </DialogHeader>

        {terbuka && <LabelQrCard dokumen={dokumen} tautanQr={tautanQr} />}

        <DialogFooter className="gap-2 pt-2">
          <Button asChild variant="outline">
            <a href={`/api/dokumen/${dokumen.id}/qr?download=1`}>
              <Download className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              <span>Unduh QR (.svg)</span>
            </a>
          </Button>
          <Button asChild>
            <Link href={`/dokumen/${dokumen.id}/label`}>
              <Printer className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              <span>Halaman Cetak</span>
            </Link>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
