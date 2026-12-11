"use client";

import WaterLensFilter from "@/components/icons/WaterLensFilter";
import useContainer from "@/components/Navbar/Client/ClientNavbar/components/GlassNavLinks/useContainer";
import { Link } from "@/i18n/navigation";
import React from "react";

interface NavItem {
  label: string;
  href: string;
  match: string | readonly string[];
}

interface Props {
  items: NavItem[];
  ariaLabel: string;
}

/** Desktop primary nav with a liquid lens that flows between links. */
const GlassNavLinks: React.FC<Props> = ({ items, ariaLabel }) => {
  const {
    navRef,
    lensRef,
    setItemRef,
    filterId,
    lens,
    ready,
    canRefract,
    activeIndex,
    onItemEnter,
    onLeave,
  } = useContainer(items.map((i) => i.match));

  return (
    <nav
      ref={navRef}
      aria-label={ariaLabel}
      onPointerLeave={onLeave}
      onBlur={onLeave}
      className="relative! hidden! md:flex! items-center! gap-0.5!"
    >
      {canRefract && <WaterLensFilter id={filterId} />}
      <span
        ref={lensRef}
        aria-hidden
        className="hb-nav-lens"
        data-ready={ready ? "" : undefined}
        data-visible={lens.visible ? "" : undefined}
        style={
          {
            "--lens-x": `${lens.x}px`,
            "--lens-w": `${lens.width}px`,
            "--hb-lens-filter": canRefract ? `url(#${filterId})` : undefined,
          } as React.CSSProperties
        }
      />
      {items.map((item, index) => {
        const active = index === activeIndex;
        return (
          <Link
            key={item.href}
            ref={setItemRef(index)}
            href={item.href}
            aria-current={active ? "page" : undefined}
            onPointerEnter={() => onItemEnter(index)}
            onFocus={() => onItemEnter(index)}
            className={`relative! z-[1]! px-3.5! py-2! rounded-full! text-sm! whitespace-nowrap! no-underline! transition-[color,scale]! duration-200! ease-out! active:scale-95! ${
              active
                ? "font-bold! text-hongbao-red-700! dark:text-night-red!"
                : "font-semibold! text-gray-700! hover:text-hongbao-red-600! dark:hover:text-night-red!"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
};

export default GlassNavLinks;
