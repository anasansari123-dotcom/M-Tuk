"use client";

import { useEffect, useRef, useState } from "react";
import { Phone } from "@/components/site/blocks";
import { rideSteps } from "@/lib/site";
import { cn } from "@/lib/utils";

// The rail holds still under the header while the page scrolls, and that scroll moves the cards
// right to left. A sideways swipe moves the same page scroll, so both gestures stay in step.
// With reduced motion (or before JavaScript runs) it is a plain swipeable row.
function StepRail() {
  const section = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const box = section.current;
    const frame = pin.current;
    const row = track.current;
    if (!box || !frame || !row || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let distance = 0;
    const move = () => {
      const stickyTop = parseFloat(getComputedStyle(frame).top) || 0;
      const travelled = Math.min(distance, Math.max(0, stickyTop - box.getBoundingClientRect().top));
      row.style.transform = `translate3d(${-travelled}px, 0, 0)`;
    };
    const measure = () => {
      distance = Math.max(0, row.scrollWidth - frame.clientWidth);
      box.style.height = `${frame.offsetHeight + distance}px`;
      move();
    };

    let lastX: number | null = null;
    const down = (event: PointerEvent) => {
      lastX = event.clientX;
    };
    const drag = (event: PointerEvent) => {
      if (lastX === null) return;
      window.scrollBy({ top: lastX - event.clientX, behavior: "instant" });
      lastX = event.clientX;
    };
    const up = () => {
      lastX = null;
    };

    frame.style.overflowX = "clip";
    frame.style.touchAction = "pan-y";
    frame.scrollLeft = 0;
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(frame);
    window.addEventListener("scroll", move, { passive: true });
    frame.addEventListener("pointerdown", down);
    frame.addEventListener("pointermove", drag);
    for (const type of ["pointerup", "pointercancel", "pointerleave"] as const) frame.addEventListener(type, up);
    return () => {
      resize.disconnect();
      window.removeEventListener("scroll", move);
      frame.removeEventListener("pointerdown", down);
      frame.removeEventListener("pointermove", drag);
      for (const type of ["pointerup", "pointercancel", "pointerleave"] as const) frame.removeEventListener(type, up);
    };
  }, []);

  return (
    <div ref={section} data-bleed className="-mx-5 sm:-mx-8 lg:hidden">
      <div
        ref={pin}
        className="sticky top-14 h-[min(calc(100svh-7.5rem-env(safe-area-inset-bottom)),43rem)] overflow-x-auto overflow-y-hidden py-4 sm:top-[4.5rem]"
      >
        <ol ref={track} className="flex h-full w-max gap-4 px-5 will-change-transform sm:px-8">
          {rideSteps.map((step, index) => (
            <li key={step.title} className="flex h-full w-[17.5rem] shrink-0 flex-col overflow-hidden rounded-3xl bg-mist px-5 pt-5">
              <h3 className="text-xl leading-snug font-bold text-navy">
                {index + 1}. {step.title}
              </h3>
              <p className="mt-2 mb-5 leading-7 text-slate-ink">{step.body}</p>
              {/* On short phones the screenshot runs off the bottom of the card instead of shrinking. */}
              <Phone src={step.image} alt={step.alt} sizes="240px" className="w-full shrink-0" />
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

// Large screens: the phone stays in view and changes screen as each step scrolls past.
// Smaller screens: StepRail, a row of cards that travels right to left with the page scroll.
export function RideStory() {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.step));
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    list.current?.querySelectorAll("[data-step]").forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div className="hidden grid-cols-[1fr_auto] gap-16 lg:grid">
        <ol ref={list}>
          {rideSteps.map((step, index) => (
            <li key={step.title} data-step={index} className="flex min-h-[24rem] items-center gap-8">
              <span
                className={cn(
                  "grid size-14 shrink-0 place-items-center rounded-full text-xl font-bold transition-colors duration-300",
                  active === index ? "bg-leaf-deep text-white" : "bg-mist text-slate-ink",
                )}
              >
                {index + 1}
              </span>
              <div className="max-w-md">
                <h3 className="text-2xl font-bold tracking-tight text-navy">{step.title}</h3>
                <p className="mt-3 text-lg leading-8 text-slate-ink">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="relative mr-10 w-[20rem]">
          <div className="sticky top-[max(6rem,calc(50vh-17.5rem))]">
            <div className="absolute inset-x-[-3.5rem] inset-y-10 -z-10 bg-[#c9f0b4] [clip-path:polygon(30%_0,100%_0,70%_100%,0_100%)]" />
            <div className="relative aspect-[9/16]">
              {rideSteps.map((step, index) => (
                <div
                  key={step.image}
                  aria-hidden={active !== index}
                  className={cn(
                    "absolute inset-0 transition-[opacity,translate] duration-500 ease-out motion-reduce:transition-none",
                    active === index ? "opacity-100" : "opacity-0",
                    index > active && "translate-y-6",
                  )}
                >
                  <Phone src={step.image} alt={step.alt} sizes="320px" className="size-full" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <StepRail />
    </>
  );
}
