import { QuestionType } from "@repo/shared";
import type { EmblaCarouselType } from "embla-carousel";
import { useEffect, useRef, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";

interface Params {
  /** Question types in the order the carousel shows them. */
  types: QuestionType[];
}

const useContainer = ({ types }: Params) => {
  const { control, reset } = useFormContext();
  const type: QuestionType | undefined = useWatch({ control, name: "type" });
  const [embla, setEmbla] = useState<EmblaCarouselType | null>(null);
  /** The first scroll jumps; later ones (e.g. an edited question loading in)
   * animate. */
  const hasScrolled = useRef(false);

  const activeIndex = type ? types.indexOf(type) : -1;

  // Bring the active type into view: on mount, and whenever it changes to a
  // card that's off-screen (picking a visible card leaves the row alone).
  useEffect(() => {
    if (!embla || activeIndex < 0) return;
    if (!embla.slidesInView().includes(activeIndex)) {
      embla.scrollTo(activeIndex, !hasScrolled.current);
    }
    hasScrolled.current = true;
  }, [embla, activeIndex]);

  return {
    control,
    reset,
    setEmbla,
  };
};

export default useContainer;
