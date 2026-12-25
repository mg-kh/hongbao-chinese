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

/** The spotlight series: blurred cover behind, poster and details in front. */
const FeaturedSeries: React.FC<Props> = ({ series }) => {
  const t = useTranslations("Reels");
  const cover = seriesCover(series);

  return (
    <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#3d0f0f] via-[#661a1a] to-[#b71c1c] p-4 text-white shadow-[0_30px_60px_-36px_rgba(140,21,21,0.95)] ring-1 ring-hongbao-gold-300/30 sm:p-5">
      {cover && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={cover}
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full scale-125 object-cover opacity-35 blur-2xl"
        />
      )}
      <div className="relative flex gap-4 sm:gap-5">
        <Link
          href={seriesHref(series)}
          className="relative block aspect-[9/16] w-[112px] shrink-0 overflow-hidden rounded-2xl bg-black/30 ring-2 ring-hongbao-gold-300 sm:w-[150px]"
        >
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-hongbao-gold-300/70">
              <FilmReelIcon size={36} weight="duotone" />
            </span>
          )}
        </Link>
        <div className="flex min-w-0 flex-1 flex-col gap-2 py-1">
          <span className="w-fit rounded-full bg-hongbao-gold-300 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-hongbao-red-800">
            {t("featured")}
          </span>
          <p className="m-0 line-clamp-2 text-xl font-extrabold leading-tight tracking-[-0.01em] sm:text-2xl">
            {series.title}
          </p>
          <p className="m-0 flex flex-wrap items-center gap-x-2 text-xs font-semibold text-hongbao-gold-100/90">
            <span>{series.category.name}</span>
            <span aria-hidden>·</span>
            <span>{t("episodes_count", { count: series.episodeCount })}</span>
            <span aria-hidden>·</span>
            <span className="flex items-center gap-1">
              <EyeIcon size={13} />
              {formatCompactAmount(series.viewCount)}
            </span>
          </p>
          {series.description && (
            <p className="m-0 line-clamp-2 text-[13px] leading-relaxed text-white/80 sm:line-clamp-3">
              {series.description}
            </p>
          )}
          <Link
            href={seriesHref(series)}
            className="mt-auto inline-flex w-fit items-center gap-2 rounded-full bg-hongbao-gold-300 px-4 py-2 text-sm font-extrabold text-hongbao-red-800 no-underline transition-colors hover:bg-hongbao-gold-200"
          >
            <PlayIcon size={14} weight="fill" />
            {t("watch_now")}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default FeaturedSeries;
