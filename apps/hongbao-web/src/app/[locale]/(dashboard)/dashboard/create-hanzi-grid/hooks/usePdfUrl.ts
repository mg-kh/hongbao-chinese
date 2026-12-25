import { useEffect, useRef, useState } from "react";
import type { PdfDocumentProps } from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/components/LivePreview/components/PdfDocument/PdfDocument";
import { renderPdf } from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/utils/renderPdf";

/**
 * Renders the worksheet to a blob URL in the background (Web Worker).
 *
 * Renders are serialized: while one is running, newer props only replace the
 * "latest" slot, and when the render finishes it either publishes (still
 * current) or immediately renders the latest one. Intermediate states are
 * skipped, so fast edits never queue up a backlog of stale renders.
 *
 * The caller owns the returned URL and must revoke it when no longer shown.
 * `blob` is the latest finished PDF, for downloading without re-rendering.
 */
const usePdfUrl = (props: PdfDocumentProps | null) => {
  const [result, setResult] = useState<{
    url: string;
    blob: Blob;
    props: PdfDocumentProps;
  } | null>(null);
  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState(false);
  const latest = useRef(props);
  const busy = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    latest.current = props;
    if (busy.current || !props) return;

    const run = async () => {
      busy.current = true;
      setRendering(true);
      try {
        for (;;) {
          const current = latest.current;
          if (!current) break;
          const blob = await renderPdf(current);
          if (!mounted.current) return;
          if (latest.current === current) {
            setResult({ url: URL.createObjectURL(blob), blob, props: current });
            setError(false);
            break;
          }
        }
      } catch (e) {
        console.error(e);
        if (mounted.current) setError(true);
      } finally {
        busy.current = false;
        if (mounted.current) setRendering(false);
      }
    };
    run();
  }, [props]);

  return {
    url: result?.url ?? null,
    /** Only when it was rendered from the current props. */
    blob: result && result.props === props ? result.blob : null,
    rendering,
    error,
  };
};

export default usePdfUrl;
