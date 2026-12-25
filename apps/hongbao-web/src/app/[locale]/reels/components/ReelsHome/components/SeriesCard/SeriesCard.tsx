import { Link } from "@/i18n/navigation";
import { TReelListItem } from "@/types/reel.type";
import { formatCompactAmount } from "@/utils/formatCompactAmount";
import { EyeIcon, FilmReelIcon, PlayIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import {
  seriesCover,
  seriesHref,
} from "@/app/[locale]/reels/components/ReelsHome/seriesHref";

interface Props {
  series: TReelListItem;
}

/** A 9:16 poster card with the title below, linking into the series. */
const SeriesCard: React.FC<Props> = ({ series }) => {
  const t = useTranslations("Reels");
  const cover = seriesCover(series);

  return (
    <Link
      href={seriesHref(series)}
      className="group flex flex-col gap-2 no-underline"
    >
      <div className="relative aspect-[9/16] overflow-hidden rounded-2xl bg-gradient-to-b from-[#3d0f0f] via-[#2a0a0a] to-[#1a0d07] shadow-[0_18px_36px_-24px_rgba(140,21,21,0.8)] ring-1 ring-black/5 transition-transform duration-300 group-hover:-translate-y-1 dark:ring-white/10">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cover}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-hongbao-gold-300/60">
            <FilmReelIcon size={36} weight="duotone" />
          </span>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/10" />
        <span className="absolute left-2 top-2 rounded-full bg-black/45 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm">
          {t("episodes_count", { count: series.episodeCount })}
        </span>
        <span className="absolute bottom-2 left-2 flex items-center gap-1 text-[11px] font-semibold text-white">
          <EyeIcon size={13} />
          {formatCompactAmount(series.viewCount)}
        </span>
        <span className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-hongbao-red-500/90 text-white shadow-[0_0_0_6px_rgba(255,208,77,0.25)]">
            <PlayIcon size={22} weight="fill" className="translate-x-px" />
          </span>
        </span>
      </div>
      <div className="flex min-w-0 flex-col gap-0.5 px-0.5">
        <span className="line-clamp-2 text-sm font-bold leading-snug text-[#2a1416] dark:text-[#ece4da]">
          {series.title}
        </span>
        <span className="text-xs font-medium text-gray-500">
          {series.category.name}
        </span>
      </div>
    </Link>
  );
};

export default SeriesCard;
