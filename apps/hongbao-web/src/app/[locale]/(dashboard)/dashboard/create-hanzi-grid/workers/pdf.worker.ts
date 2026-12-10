/// <reference lib="webworker" />
import { pdf } from "@react-pdf/renderer";
import {
  pdfElement,
  PdfDocumentProps,
} from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/components/LivePreview/components/PdfDocument/PdfDocument";

export type PdfWorkerRequest = { id: number; props: PdfDocumentProps };
export type PdfWorkerResponse =
  { id: number; blob: Blob } | { id: number; error: string };

/** Lays out and encodes the worksheet off the main thread. */
self.onmessage = async ({ data }: MessageEvent<PdfWorkerRequest>) => {
  let res: PdfWorkerResponse;
  try {
    const blob = await pdf(pdfElement(data.props)).toBlob();
    res = { id: data.id, blob };
  } catch (e) {
    res = { id: data.id, error: e instanceof Error ? e.message : String(e) };
  }
  self.postMessage(res);
};
