"use client";

import { useIsomorphicEffect } from "@mantine/hooks";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { SplitText } from "gsap/SplitText";
import { useRef } from "react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);
}

/**
 * Entrance + ambient motion for the "Begin your journey" banner. Nothing is
 * scrubbed to the scroll position - scrolling only *starts* the entrances:
 *  1. silk ribbons draw themselves in; sparks twinkle
 *  2. title lines rise out of a mask, description / CTAs fade in
 *
 * Everything lives inside gsap.matchMedia, so it is skipped entirely under
 * prefers-reduced-motion and fully reverted on unmount.
 */
const useContainer = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useIsomorphicEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    const mm = gsap.matchMedia(root);

    mm.add({ motion: "(prefers-reduced-motion: no-preference)" }, (ctx) => {
      const { motion } = ctx.conditions ?? {};
      if (!motion) return;

      const q = gsap.utils.selector(root);
      // 1. Ribbons: strands draw along their path, haze fades in behind
      const ribbonIn = gsap.timeline({
        scrollTrigger: { trigger: root, start: "top 85%", once: true },
      });
      ribbonIn
        .from(q("[data-ribbon-line]"), {
          drawSVG: "0%",
          duration: 2.2,
          ease: "power3.inOut",
          stagger: { each: 0.015, from: "random" },
        })
        .from(
          q("[data-ribbon-glow]"),
          { autoAlpha: 0, duration: 1.6, ease: "power2.out", stagger: 0.1 },
          0.5,
        );

      // Flow, once the ribbons have drawn in:
      // a) the haze breathes
      ribbonIn.to(q<SVGPathElement>("[data-ribbon-glow]"), {
        autoAlpha: (_, el: SVGPathElement) =>
          Number(el.getAttribute("opacity") ?? 1) * 0.55,
        duration: 3.2,
        ease: "sine.inOut",
        stagger: { each: 0.5, repeat: -1, yoyo: true },
      });

      // b) the silk sways like fabric in a draught (the bottom-right cluster
      //    is rotated 180deg, so it naturally mirrors the top-left one)
      gsap.to(q("[data-ribbon-sway]"), {
        rotation: 1.8,
        x: -8,
        y: 12,
        transformOrigin: "0% 100%",
        duration: 5.5,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
        stagger: 1.4,
      });

      // c) light pulses race along the strands: a short drawn segment that
      //    slides from one end of the path to the other, then waits
      q<SVGGElement>("[data-ribbon-pulse]").forEach((pulse) => {
        const strokes = pulse.querySelectorAll("path");
        // halo is dimmer than the core
        const peak = (i: number) => (i ? 1 : 0.5);
        gsap.set(strokes, { drawSVG: "0% 0%", opacity: 0 });
        gsap.to(strokes, {
          keyframes: [
            {
              drawSVG: "0% 14%",
              opacity: peak,
              duration: 0.35,
              ease: "power1.in",
            },
            { drawSVG: "86% 100%", duration: 2.4, ease: "power1.inOut" },
            {
              drawSVG: "100% 100%",
              opacity: 0,
              duration: 0.35,
              ease: "power1.out",
            },
          ],
          delay: 2 + gsap.utils.random(0, 3),
          repeat: -1,
          repeatDelay: gsap.utils.random(1, 3.5),
        });
      });

      // Sparks twinkle and bob on their own clocks
      q<SVGCircleElement>("[data-spark]").forEach((spark) => {
        gsap.to(spark, {
          autoAlpha: gsap.utils.random(0.1, 0.35),
          y: gsap.utils.random(-14, -4),
          duration: gsap.utils.random(1.6, 3.4),
          delay: gsap.utils.random(0, 2),
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
      });

      // 2. Copy
      const intro = gsap.timeline({
        paused: true,
        defaults: { ease: "expo.out", duration: 1 },
      });
      ScrollTrigger.create({
        trigger: root,
        start: "top 65%",
        once: true,
        onEnter: () => intro.play(),
      });

      intro.from(q("[data-journey='badge']"), {
        y: 24,
        scale: 0.85,
        autoAlpha: 0,
        ease: "back.out(2)",
        duration: 0.7,
      });

      const title = q<HTMLElement>("[data-journey='title']")[0];
      if (title) {
        // Hidden until fonts settle, so line breaks are measured correctly
        gsap.set(title, { autoAlpha: 0 });
        document.fonts.ready.then(() =>
          // ctx.add keeps the async-created split/tween revertible
          ctx.add(() => {
            const split = SplitText.create(title, {
              type: "lines",
              mask: "lines",
              linesClass: "journey-line",
            });
            gsap.set(title, { autoAlpha: 1 });
            intro.from(
              split.lines,
              {
                yPercent: 115,
                rotation: 4,
                transformOrigin: "0% 0%",
                duration: 1.2,
                stagger: 0.12,
                // restore the original DOM so the title reflows naturally
                onComplete: () => split.revert(),
              },
              0.15,
            );
          }),
        );
      }

      intro.from(
        q("[data-journey='cta']"),
        { y: 30, autoAlpha: 0, scale: 0.94, stagger: 0.1, duration: 0.9 },
        0.6,
      );
      intro.from(
        q("[data-journey='description']"),
        { y: 16, autoAlpha: 0, duration: 0.9 },
        0.45,
      );
    });

    return () => mm.revert();
  }, []);

  return { sectionRef };
};

export default useContainer;
