import { Link } from "@/i18n/navigation";
import { TReelListItem } from "@/types/reel.type";
import { FilmReelIcon } from "@phosphor-icons/react";
import {
  seriesCover,
  seriesHref,
} from "@/app/[locale]/reels/components/ReelsHome/seriesHref";

interface Props {
  series: TReelListItem[];
}

/** Most-watched series as a numbered, sideways-scrolling ranking. */
const TrendingRow: React.FC<Props> = ({ series }) => (
  <ol className="-mx-4 m-0 flex list-none gap-1 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:-mx-6 sm:px-6">
    {series.map((s, i) => {
      const cover = seriesCover(s);
      return (
        <li key={s.id} className="shrink-0">
          <Link
            href={seriesHref(s)}
            aria-label={`${i + 1}. ${s.title}`}
            className="group flex items-end no-underline"
          >
            <span
              aria-hidden
              className="-mr-4 select-none text-[88px] font-black leading-[0.8] tracking-tighter text-transparent [-webkit-text-stroke:2px_var(--color-hongbao-red-400)] sm:text-[108px]"
            >
              {i + 1}
            </span>
            <span className="relative block aspect-[9/16] w-[108px] overflow-hidden rounded-xl bg-gradient-to-b from-[#3d0f0f] to-[#1a0d07] shadow-[0_14px_28px_-18px_rgba(140,21,21,0.9)] ring-1 ring-black/5 transition-transform duration-300 group-hover:-translate-y-1 sm:w-[128px] dark:ring-white/10">
              {cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={cover}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center text-hongbao-gold-300/60">
                  <FilmReelIcon size={28} weight="duotone" />
                </span>
              )}
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-2 pb-2 pt-8 text-left text-xs font-bold leading-tight text-white">
                <span className="line-clamp-2">{s.title}</span>
              </span>
            </span>
          </Link>
        </li>
      );
    })}
  </ol>
);

export default TrendingRow;
