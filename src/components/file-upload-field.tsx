"use client";

import * as React from "react";
import { FileText, Upload } from "lucide-react";
import { Label } from "@/components/ui/label";
import {
  cn,
  EKSTENSI_DITERIMA,
  formatUkuranFile,
  validasiFileDokumen,
} from "@/lib/utils";

const ACCEPT_ATTR = EKSTENSI_DITERIMA.map((ext) => `.${ext}`).join(",");

export function FileUploadField({
  id = "file-dokumen",
  label = "File Dokumen",
  file,
  error,
  disabled,
  onFileChange,
  onErrorChange,
}: {
  id?: string;
  label?: string;
  file: File | null;
  error?: string;
  disabled?: boolean;
  onFileChange: (file: File | null) => void;
  onErrorChange?: (pesan: string | undefined) => void;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);

  function prosesFile(dipilih: File | null) {
    if (!dipilih) {
      onFileChange(null);
      return;
    }
    const pesanError = validasiFileDokumen(dipilih);
    if (pesanError) {
      onFileChange(null);
      onErrorChange?.(pesanError);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    onErrorChange?.(undefined);
    onFileChange(dipilih);
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div
        className={cn(
          "rounded-[8px] border border-dashed bg-[var(--color-surface)] p-4 transition-colors duration-150",
          error
            ? "border-[var(--color-error)] bg-[var(--color-error-bg)]/40"
            : "border-[var(--color-border)]",
        )}
      >
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={ACCEPT_ATTR}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : `${id}-help`}
          onChange={(e) => prosesFile(e.target.files?.[0] ?? null)}
          className="sr-only"
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-page)] text-[var(--color-primary)]">
              {file ? (
                <FileText className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Upload className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0">
              {file ? (
                <>
                  <p className="truncate font-mono text-sm font-medium text-[var(--color-text)]">
                    {file.name}
                  </p>
                  <p className="text-xs text-[var(--color-text-muted)] tabular-nums">
                    Ukuran: {formatUkuranFile(file.size)}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-sm font-medium text-[var(--color-text)]">
                    Pilih file dokumen dari komputer Anda
                  </p>
                  <p id={`${id}-help`} className="text-xs text-[var(--color-text-muted)]">
                    Maksimal 20 MB. Mendukung PDF, Word, Excel, PowerPoint,
                    OpenDocument, TXT, JPG, PNG, dan TIFF.
                  </p>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            className="inline-flex h-9 shrink-0 items-center justify-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-page)] px-3.5 text-sm font-medium text-[var(--color-text)] transition-colors duration-150 hover:bg-[var(--color-primary-50)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer"
          >
            {file ? "Ganti File" : "Pilih File"}
          </button>
        </div>
      </div>

      {error && (
        <p id={`${id}-error`} className="text-sm text-[var(--color-error)]">
          {error}
        </p>
      )}
    </div>
  );
}
