"use client";

import { cn } from "@/utils/cn";
import { formatCompactAmount } from "@/utils/formatCompactAmount";
import { formatDuration } from "@/utils/formatDuration";
import { episodeThumbnail } from "@/utils/youtube";
import { Drawer, Loader, ScrollArea } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import { EyeIcon, PlayIcon } from "@phosphor-icons/react";
import { useMemo } from "react";
import { useTranslations } from "next-intl";
import useContainer from "@/app/[locale]/reels/components/EpisodesSheet/useContainer";

interface Props {
  reelId: string;
  currentEpisodeId?: string;
  onClose: () => void;
  onPlay: (reelId: string, episodeId: string) => void;
}

/** A series' seasons and episodes: a bottom sheet on phones, a side panel on desktop. */
const EpisodesSheet: React.FC<Props> = ({
  reelId,
  currentEpisodeId,
  onClose,
  onPlay,
}) => {
  const t = useTranslations("Reels");
  const isDesktop = useMediaQuery("(min-width: 48em)");
  const { reel, isLoading, seasons, seasonId, setSeasonId, episodes } =
    useContainer(reelId, currentEpisodeId);
  const totalEpisodes = useMemo(
    () => seasons.reduce((n, s) => n + s.episodes.length, 0),
    [seasons],
  );
  const firstEpisode = seasons.find((s) => s.episodes.length)?.episodes[0];

  return (
    <Drawer
      opened
      onClose={onClose}
      position={isDesktop ? "right" : "bottom"}
      size={isDesktop ? 420 : "75%"}
      title={t("episodes")}
      radius={isDesktop ? 0 : "lg"}
      scrollAreaComponent={ScrollArea.Autosize}
      classNames={{ title: "font-bold! text-lg! line-clamp-1!" }}
    >
      {isLoading || !reel ? (
        <div className="flex justify-center py-10">
          <Loader size="sm" color="hongbao-red" />
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {/* the series */}
          <div className="flex gap-4 rounded-2xl bg-gradient-to-br from-hongbao-red-50 to-hongbao-cream-50 p-3 ring-1 ring-gray-200 dark:from-white/5 dark:to-white/[0.02] dark:ring-white/10">
            {reel.coverImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={reel.coverImage}
                alt=""
                className="h-[120px] w-[68px] shrink-0 rounded-xl object-cover ring-2 ring-hongbao-gold-300"
              />
            )}
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className="w-fit rounded-full bg-hongbao-gold-300 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-hongbao-red-800">
                {reel.category.name}
              </span>
              <p className="m-0 line-clamp-2 text-base font-extrabold leading-snug text-[#2a1416] dark:text-[#ece4da]">
                {reel.title}
              </p>
              <p className="m-0 text-xs font-semibold text-gray-500">
                {t("episodes_count", { count: totalEpisodes })}
                {seasons.length > 1 &&
                  ` · ${t("seasons_count", { count: seasons.length })}`}
              </p>
              {firstEpisode && (
                <button
                  type="button"
                  onClick={() => onPlay(reel.id, firstEpisode.id)}
                  className="mt-auto inline-flex w-fit items-center gap-1.5 rounded-full bg-hongbao-red-500 px-3.5 py-1.5 text-xs font-bold text-white shadow-[0_10px_20px_-12px_rgba(217,30,38,0.9)] transition-colors hover:bg-hongbao-red-600"
                >
                  <PlayIcon size={12} weight="fill" />
                  {t("play_from_start")}
                </button>
              )}
            </div>
          </div>
          {reel.description && (
            <p className="m-0 line-clamp-4 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
              {reel.description}
            </p>
          )}

          {seasons.length > 1 && (
            <div
              role="tablist"
              className="sticky top-0 z-10 -mx-4 flex gap-2 overflow-x-auto bg-[var(--mantine-color-body)] px-4 py-2 [scrollbar-width:none]"
            >
              {seasons.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={s.id === seasonId}
                  onClick={() => setSeasonId(s.id)}
                  className={cn(
                    "shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors",
                    s.id === seasonId
                      ? "bg-hongbao-red-500 text-white"
                      : "bg-hongbao-red-50 text-hongbao-red-700 hover:bg-hongbao-red-100 dark:bg-white/5 dark:text-gray-200 dark:hover:bg-white/10",
                  )}
                >
                  {/* a named season shows only its name */}
                  {s.title ?? t("season", { number: s.number })}
                </button>
              ))}
            </div>
          )}

          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {episodes.map((ep) => {
              const playing = ep.id === currentEpisodeId;
              return (
                <li key={ep.id}>
                  <button
                    type="button"
                    onClick={() => onPlay(reel.id, ep.id)}
                    aria-current={playing || undefined}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors",
                      playing
                        ? "bg-hongbao-red-50 ring-1 ring-hongbao-red-100 dark:bg-white/5 dark:ring-white/10"
                        : "hover:bg-hongbao-cream-50 dark:hover:bg-white/5",
                    )}
                  >
                    <span
                      className={cn(
                        "relative h-[84px] w-[60px] shrink-0 overflow-hidden rounded-lg bg-gradient-to-b from-[#3d0f0f] to-[#1a0d07]",
                        playing && "ring-2 ring-hongbao-red-500",
                      )}
                    >
                      {episodeThumbnail(ep) && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={episodeThumbnail(ep) ?? undefined}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      )}
                      <span className="absolute inset-0 flex items-center justify-center bg-black/20 text-white">
                        {playing ? (
                          // a small equaliser: this one is on screen
                          <span
                            aria-hidden
                            className="flex h-4 items-end gap-[3px]"
                          >
                            {[0, 1, 2].map((i) => (
                              <span
                                key={i}
                                className="hb-reel-eq w-[3px] rounded-full bg-hongbao-gold-300"
                                style={{ animationDelay: `${i * 0.18}s` }}
                              />
                            ))}
                          </span>
                        ) : (
                          <PlayIcon size={18} weight="fill" />
                        )}
                      </span>
                      {formatDuration(ep.duration) && (
                        <span className="absolute bottom-1 right-1 rounded bg-black/65 px-1 text-[10px] font-semibold tabular-nums text-white">
                          {formatDuration(ep.duration)}
                        </span>
                      )}
                    </span>
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span
                        className={cn(
                          "text-xs font-bold",
                          playing
                            ? "text-hongbao-red-600 dark:text-night-red"
                            : "text-gray-500",
                        )}
                      >
                        {playing
                          ? t("now_playing")
                          : t("episode", { number: ep.number })}
                      </span>
                      <span className="line-clamp-2 text-sm font-semibold">
                        {ep.title}
                      </span>
                      <span className="flex items-center gap-2 text-xs text-gray-500">
                        <span className="flex items-center gap-0.5">
                          <EyeIcon size={12} />
                          {formatCompactAmount(ep.viewCount)}
                        </span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </Drawer>
  );
};

export default EpisodesSheet;
