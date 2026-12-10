import type { PdfDocumentProps } from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/components/LivePreview/components/PdfDocument/PdfDocument";
import type { PdfWorkerResponse } from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/workers/pdf.worker";

class WorkerUnavailable extends Error {}

type Pending = { resolve: (b: Blob) => void; reject: (e: Error) => void };

/** undefined: not tried yet; null: unavailable, render on the main thread. */
let worker: Worker | null | undefined;
const pending = new Map<number, Pending>();
let seq = 0;

const disableWorker = (reason: unknown) => {
  console.warn("PDF worker unavailable, rendering on main thread", reason);
  worker?.terminate();
  worker = null;
  pending.forEach((p) => p.reject(new WorkerUnavailable()));
  pending.clear();
};

const getWorker = () => {
  if (worker !== undefined) return worker;
  try {
    // Relative on purpose: bundlers only detect workers from the literal
    // `new Worker(new URL("./…", import.meta.url))` form, not @-aliases.
    worker = new Worker(new URL("../workers/pdf.worker.ts", import.meta.url), {
      type: "module",
    });
    worker.onmessage = ({ data }: MessageEvent<PdfWorkerResponse>) => {
      const p = pending.get(data.id);
      if (!p) return;
      pending.delete(data.id);
      if ("blob" in data) p.resolve(data.blob);
      // Worker environments differ (fonts, images); retry on the main thread.
      else disableWorker(data.error);
    };
    worker.onerror = (e) => disableWorker(e.message);
  } catch (e) {
    disableWorker(e);
  }
  return worker;
};

const renderOnMainThread = async (props: PdfDocumentProps) => {
  const [{ pdf }, { pdfElement }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/components/LivePreview/components/PdfDocument/PdfDocument"),
  ]);
  return pdf(pdfElement(props)).toBlob();
};

/**
 * Renders the worksheet PDF in a Web Worker so layout (hundreds of ms for
 * long sheets) never blocks typing. Falls back to the main thread if the
 * worker can't start or fails.
 */
export const renderPdf = async (props: PdfDocumentProps): Promise<Blob> => {
  const w = getWorker();
  if (w) {
    try {
      return await new Promise<Blob>((resolve, reject) => {
        const id = ++seq;
        pending.set(id, { resolve, reject });
        w.postMessage({ id, props });
      });
    } catch (e) {
      if (!(e instanceof WorkerUnavailable)) throw e;
    }
  }
  return renderOnMainThread(props);
};
