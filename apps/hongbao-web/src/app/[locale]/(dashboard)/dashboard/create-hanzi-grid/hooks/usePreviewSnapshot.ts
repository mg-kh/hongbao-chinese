import { useEffect, useState } from "react";
import { FormField } from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/schemas/CreateHanziGridSchema";
import {
  hanChars,
  loadStrokes,
  StrokeMap,
} from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/utils/strokeData";

export interface PreviewSnapshot {
  values: FormField;
  strokeMap: StrokeMap;
}

/**
 * Pairs form values with the stroke data they need and publishes both at once,
 * so the (expensive) PDF is regenerated once per change instead of once for the
 * new text and again when its strokes arrive.
 */
const usePreviewSnapshot = (values: FormField | undefined) => {
  const [snapshot, setSnapshot] = useState<PreviewSnapshot | null>(null);

  useEffect(() => {
    if (!values) return;
    let cancelled = false;
    const chars = hanChars(
      (values.pages ?? [])
        .flatMap((p) => p?.rows ?? [])
        .map((r) => r?.text ?? "")
        .join(""),
    );
    Promise.all(chars.map(loadStrokes)).then((results) => {
      if (cancelled) return;
      const strokeMap: StrokeMap = {};
      chars.forEach((c, i) => {
        const strokes = results[i];
        if (strokes) strokeMap[c] = strokes;
      });
      setSnapshot({ values, strokeMap });
    });
    return () => {
      cancelled = true;
    };
  }, [values]);

  // Still resolving strokes for the latest values.
  const loading = snapshot?.values !== values;

  return { snapshot, loading };
};

export default usePreviewSnapshot;
