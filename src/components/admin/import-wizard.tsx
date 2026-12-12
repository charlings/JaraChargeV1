"use client";

import { CheckCircle2, Download, FileSpreadsheet, TriangleAlert, Upload } from "lucide-react";
import Papa from "papaparse";
import { useId, useMemo, useState } from "react";
import { importBatch, importProductImages, type ImportRowOutcome } from "@/features/admin/actions/import";
import {
  COLUMN_HELP,
  CSV_COLUMNS,
  MAX_ROWS,
  readHeader,
  validateRows,
  type CsvColumn,
  type CsvRow,
  type ImportContext,
  type RowResult,
} from "@/features/admin/csv";
import { cn } from "@/lib/utils";
import { Badge, Button, ButtonLink, Card, Table } from "./ui";

type Parsed = {
  fileName: string;
  rows: CsvRow[];
  present: CsvColumn[];
  unknown: string[];
  results: RowResult[];
};
type Progress = { phase: "rows" | "photos" | "done"; done: number; total: number };
type Summary = {
  outcomes: ImportRowOutcome[];
  photoFailures: { sku: string; url: string; reason: string }[];
  photosAdded: number;
};

const BATCH = 50;

export function ImportWizard({ ctx }: { ctx: ImportContext }) {
  const inputId = useId();
  const [parsed, setParsed] = useState<Parsed | null>(null);
  const [fileError, setFileError] = useState("");
  const [skipErrors, setSkipErrors] = useState(false);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [dragging, setDragging] = useState(false);

  const counts = useMemo(() => {
    const c = { create: 0, update: 0, unchanged: 0, errors: 0, photos: 0 };
    for (const r of parsed?.results ?? []) {
      if (!r.ok) c.errors++;
      else {
        c[r.action]++;
        c.photos += r.newImageUrls.length;
      }
    }
    return c;
  }, [parsed]);

  function readFile(file: File | undefined) {
    setFileError("");
    setSummary(null);
    setSkipErrors(false);
    if (!file) return;
    if (!/\.csv$/i.test(file.name) && file.type !== "text/csv") {
      setFileError("Choose a .csv file. In Google Sheets: File → Download → Comma-separated values.");
      return;
    }
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: "greedy",
      transformHeader: (h) => h.replace(/^﻿/, "").trim().toLowerCase(),
      complete: ({ data, meta, errors }) => {
        const { present, unknown } = readHeader(meta.fields ?? []);
        if (!present.includes("sku")) {
          setParsed(null);
          setFileError("The file needs a sku column. Start from the template or an export.");
          return;
        }
        if (data.length === 0) {
          setParsed(null);
          setFileError("The file has no product rows.");
          return;
        }
        if (data.length > MAX_ROWS) {
          setParsed(null);
          setFileError(`That's ${data.length} rows. Import up to ${MAX_ROWS} at a time.`);
          return;
        }
        const broken = errors.find((e) => e.type === "Quotes" || e.type === "Delimiter");
        if (broken) {
          setParsed(null);
          setFileError(
            `Row ${(broken.row ?? 0) + 2} couldn't be read (${broken.message}). Re-save the file as CSV and try again.`,
          );
          return;
        }
        // Keep only known columns, as plain text (extra cells beyond the header are dropped).
        const rows: CsvRow[] = data.map((d) => {
          const row: CsvRow = {};
          for (const c of present) row[c] = typeof d[c] === "string" ? d[c] : String(d[c] ?? "");
          return row;
        });
        setParsed({ fileName: file.name, rows, present, unknown, results: validateRows(rows, ctx, present) });
      },
      error: () => setFileError("Couldn't read that file."),
    });
  }

  async function runImport() {
    if (!parsed) return;
    const work = parsed.results
      .map((r, i) => ({ r, raw: parsed.rows[i] }))
      .filter(({ r }) => r.ok && r.action !== "unchanged");
    const outcomes: ImportRowOutcome[] = [];
    setProgress({ phase: "rows", done: 0, total: work.length });

    for (let i = 0; i < work.length; i += BATCH) {
      const chunk = work.slice(i, i + BATCH);
      const res = await importBatch({
        rows: chunk.map(({ r, raw }) => ({ rowNumber: r.rowNumber, row: raw })),
        present: parsed.present,
      });
      if (res.ok) outcomes.push(...res.outcomes);
      else
        outcomes.push(
          ...chunk.map(({ r }) => ({
            rowNumber: r.rowNumber,
            sku: r.sku,
            status: "failed" as const,
            message: res.message,
          })),
        );
      setProgress({ phase: "rows", done: Math.min(i + BATCH, work.length), total: work.length });
    }

    const withPhotos = outcomes.filter((o) => o.productId && o.newImageUrls?.length);
    const photoFailures: Summary["photoFailures"] = [];
    let photosAdded = 0;
    setProgress({ phase: "photos", done: 0, total: withPhotos.length });
    for (const [i, o] of withPhotos.entries()) {
      const res = await importProductImages(o.productId!, o.newImageUrls!);
      photosAdded += res.added;
      photoFailures.push(...res.failed.map((f) => ({ sku: o.sku, ...f })));
      setProgress({ phase: "photos", done: i + 1, total: withPhotos.length });
    }

    const skipped = parsed.results
      .filter((r) => !r.ok)
      .map((r) => ({
        rowNumber: r.rowNumber,
        sku: r.sku,
        status: "failed" as const,
        message: "Skipped: " + (r.ok ? "" : r.errors.map((e) => `${e.column}: ${e.message}`).join(" ")),
      }));
    setProgress({ phase: "done", done: 1, total: 1 });
    setSummary({
      outcomes: [...outcomes, ...skipped].sort((a, b) => a.rowNumber - b.rowNumber),
      photoFailures,
      photosAdded,
    });
    setParsed(null);
  }

  if (summary) return <ImportSummary summary={summary} onAgain={() => setSummary(null)} />;

  const busy = progress !== null && progress.phase !== "done";
  const nothingToDo = counts.create + counts.update === 0;
  const blocked = counts.errors > 0 && !skipErrors;

  return (
    <div className="space-y-6">
      <Card
        title="1. Get a file"
        description="Start from the template for new products, or export your products to edit them in a spreadsheet."
      >
        <div className="flex flex-wrap gap-2">
          <a
            href="/admin/import/template.csv"
            className="border-line rounded-control hover:bg-offwhite bg-surface inline-flex h-11 items-center gap-2 border px-4 text-sm font-semibold"
          >
            <Download className="size-4" aria-hidden /> Download template
          </a>
          <a
            href="/admin/products/export.csv"
            className="border-line rounded-control hover:bg-offwhite bg-surface inline-flex h-11 items-center gap-2 border px-4 text-sm font-semibold"
          >
            <FileSpreadsheet className="size-4" aria-hidden /> Export current products
          </a>
        </div>
        <details className="mt-5">
          <summary className="text-blue cursor-pointer text-sm font-semibold">
            What goes in each column
          </summary>
          <Table className="mt-3">
            <thead>
              <tr>
                <th>Column</th>
                <th>What to put</th>
              </tr>
            </thead>
            <tbody>
              {CSV_COLUMNS.map((c) => (
                <tr key={c}>
                  <td className="font-mono text-xs whitespace-nowrap">{c}</td>
                  <td className="text-slate">{COLUMN_HELP[c]}</td>
                </tr>
              ))}
            </tbody>
          </Table>
          <p className="text-slate mt-3 text-xs leading-relaxed">
            Rows are matched by SKU. Nothing is ever deleted. For existing products, only the columns in your
            file change, so a file with just <code>sku</code> and <code>price_ngn</code> updates prices only.
          </p>
        </details>
      </Card>

      <Card title="2. Choose your file" description={`CSV, up to ${MAX_ROWS.toLocaleString()} rows.`}>
        <label
          htmlFor={inputId}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            readFile(e.dataTransfer.files[0]);
          }}
          className={cn(
            "border-line text-slate hover:border-fg/40 hover:text-fg rounded-card flex cursor-pointer flex-col items-center justify-center gap-2 border-2 border-dashed px-6 py-10 text-center text-sm transition-colors",
            dragging && "border-blue bg-blue-50",
            busy && "pointer-events-none opacity-50",
          )}
        >
          <Upload className="size-7" aria-hidden />
          <span className="font-semibold">{parsed ? parsed.fileName : "Choose a CSV file"}</span>
          <span className="text-xs">or drop it here</span>
        </label>
        <input
          id={inputId}
          type="file"
          accept=".csv,text/csv"
          className="sr-only"
          disabled={busy}
          onChange={(e) => {
            readFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        {fileError && (
          <p
            role="alert"
            className="rounded-control mt-4 bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300"
          >
            {fileError}
          </p>
        )}
      </Card>

      {parsed && (
        <Card title="3. Check and import">
          <div className="space-y-5">
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Summary">
              <Stat label="New" value={counts.create} tone="blue" />
              <Stat label="To update" value={counts.update} tone="green" />
              <Stat label="Unchanged" value={counts.unchanged} tone="neutral" />
              <Stat label="With errors" value={counts.errors} tone={counts.errors ? "red" : "neutral"} />
            </ul>
            {counts.photos > 0 && (
              <p className="text-slate text-sm">
                {counts.photos} new photo link{counts.photos === 1 ? "" : "s"} will be downloaded.
              </p>
            )}
            {parsed.unknown.length > 0 && (
              <p className="rounded-control bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-400/10 dark:text-amber-200">
                Ignoring column{parsed.unknown.length === 1 ? "" : "s"} we don&apos;t use:{" "}
                {parsed.unknown.join(", ")}.
              </p>
            )}

            {counts.errors > 0 && <ErrorTable results={parsed.results} />}
            {counts.create + counts.update > 0 && <ChangeTable results={parsed.results} />}

            {busy && progress && (
              <div aria-live="polite">
                <p className="text-sm font-semibold">
                  {progress.phase === "rows"
                    ? `Saving products… ${progress.done} of ${progress.total}`
                    : `Adding photos… ${progress.done} of ${progress.total} products`}
                </p>
                <div className="bg-offwhite mt-2 h-2 overflow-hidden rounded-full">
                  <div
                    className="bg-blue h-full transition-all"
                    style={{ width: `${progress.total ? (progress.done / progress.total) * 100 : 100}%` }}
                  />
                </div>
              </div>
            )}

            <div className="border-line flex flex-wrap items-center justify-between gap-4 border-t pt-5">
              {counts.errors > 0 ? (
                <label className="flex items-start gap-3 text-sm">
                  <input
                    type="checkbox"
                    checked={skipErrors}
                    onChange={(e) => setSkipErrors(e.target.checked)}
                    disabled={busy}
                    className="accent-navy mt-0.5 size-4"
                  />
                  <span>
                    <span className="font-semibold">
                      Skip the {counts.errors} row{counts.errors === 1 ? "" : "s"} with errors
                    </span>
                    <span className="text-slate block">Or fix them in the file and choose it again.</span>
                  </span>
                </label>
              ) : (
                <span className="text-slate text-sm">
                  {nothingToDo ? "Nothing to change." : "Ready to import."}
                </span>
              )}
              <Button onClick={runImport} disabled={blocked || nothingToDo} pending={busy}>
                {busy
                  ? "Importing…"
                  : `Import ${counts.create + counts.update} product${counts.create + counts.update === 1 ? "" : "s"}`}
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "blue" | "green" | "neutral" | "red";
}) {
  const colors = {
    blue: "text-blue",
    green: "text-ok",
    neutral: "text-slate",
    red: "text-red-600 dark:text-red-400",
  };
  return (
    <li className="border-line rounded-control border p-3">
      <p className={cn("text-2xl font-semibold tabular-nums", colors[tone])}>{value}</p>
      <p className="text-slate text-xs font-medium">{label}</p>
    </li>
  );
}

function ErrorTable({ results }: { results: RowResult[] }) {
  const errors = results.flatMap((r) =>
    r.ok ? [] : r.errors.map((e) => ({ row: r.rowNumber, sku: r.sku, ...e })),
  );
  return (
    <div>
      <p className="flex items-center gap-2 text-sm font-semibold text-red-700 dark:text-red-300">
        <TriangleAlert className="size-4" aria-hidden /> Fix these in your file
      </p>
      <Table className="mt-2 max-h-80 overflow-y-auto">
        <thead>
          <tr>
            <th>Row</th>
            <th>SKU</th>
            <th>Column</th>
            <th>Problem</th>
          </tr>
        </thead>
        <tbody>
          {errors.slice(0, 200).map((e, i) => (
            <tr key={i}>
              <td className="tabular-nums">{e.row}</td>
              <td className="font-mono text-xs whitespace-nowrap">{e.sku || "—"}</td>
              <td className="font-mono text-xs">{e.column}</td>
              <td>{e.message}</td>
            </tr>
          ))}
        </tbody>
      </Table>
      {errors.length > 200 && (
        <p className="text-slate mt-2 text-xs">Showing the first 200 of {errors.length} problems.</p>
      )}
    </div>
  );
}

function ChangeTable({ results }: { results: RowResult[] }) {
  const rows = results.filter((r): r is Extract<RowResult, { ok: true }> => r.ok && r.action !== "unchanged");
  return (
    <details open={rows.length <= 20}>
      <summary className="cursor-pointer text-sm font-semibold">What will change ({rows.length})</summary>
      <Table className="mt-2 max-h-96 overflow-y-auto">
        <thead>
          <tr>
            <th>Row</th>
            <th>Product</th>
            <th>Change</th>
          </tr>
        </thead>
        <tbody>
          {rows.slice(0, 300).map((r) => (
            <tr key={r.rowNumber}>
              <td className="tabular-nums">{r.rowNumber}</td>
              <td>
                <span className="font-semibold">{r.name}</span>
                <span className="text-slate block text-xs">{r.sku}</span>
              </td>
              <td>
                {r.action === "create" ? (
                  <Badge tone="blue">New</Badge>
                ) : (
                  <span className="text-slate text-xs">
                    {r.changes.map((c) => c.replace(/_ngn$/, "").replace(/_/g, " ")).join(", ")}
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </details>
  );
}

function ImportSummary({ summary, onAgain }: { summary: Summary; onAgain: () => void }) {
  const count = (s: ImportRowOutcome["status"]) => summary.outcomes.filter((o) => o.status === s).length;
  const failed = summary.outcomes.filter((o) => o.status === "failed");
  return (
    <Card>
      <div className="space-y-5">
        <div className="flex items-start gap-3">
          {failed.length ? (
            <TriangleAlert className="mt-0.5 size-6 text-amber-600" aria-hidden />
          ) : (
            <CheckCircle2 className="text-ok mt-0.5 size-6" aria-hidden />
          )}
          <div>
            <h2 className="text-lg font-bold">Import finished</h2>
            <p className="text-slate text-sm" role="status">
              {count("created")} created · {count("updated")} updated · {summary.photosAdded} photo
              {summary.photosAdded === 1 ? "" : "s"} added
              {failed.length ? ` · ${failed.length} not imported` : ""}
            </p>
          </div>
        </div>
        {failed.length > 0 && (
          <Table>
            <thead>
              <tr>
                <th>Row</th>
                <th>SKU</th>
                <th>Why</th>
              </tr>
            </thead>
            <tbody>
              {failed.map((o) => (
                <tr key={o.rowNumber}>
                  <td className="tabular-nums">{o.rowNumber}</td>
                  <td className="font-mono text-xs whitespace-nowrap">{o.sku || "—"}</td>
                  <td>{o.message}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
        {summary.photoFailures.length > 0 && (
          <div>
            <p className="text-sm font-semibold">Photos that couldn&apos;t be added</p>
            <p className="text-slate text-xs">
              The products imported; add these photos from each product&apos;s page.
            </p>
            <Table className="mt-2">
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Link</th>
                  <th>Why</th>
                </tr>
              </thead>
              <tbody>
                {summary.photoFailures.map((f, i) => (
                  <tr key={i}>
                    <td className="font-mono text-xs whitespace-nowrap">{f.sku}</td>
                    <td className="max-w-xs truncate text-xs">{f.url}</td>
                    <td>{f.reason}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        )}
        <div className="flex gap-2">
          <ButtonLink href="/admin/products">View products</ButtonLink>
          <Button variant="secondary" onClick={onAgain}>
            Import another file
          </Button>
        </div>
      </div>
    </Card>
  );
}
