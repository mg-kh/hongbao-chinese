import { TReelCategory } from "@/types/reel.type";
import { cn } from "@/utils/cn";
import { CaretLeftIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";

interface Props {
  categories: TReelCategory[];
  categoryId?: string;
  onSelectCategory: (id?: string) => void;
  /** Back to the reels home. */
  onBack: () => void;
}

/** Back button and category chips over the top of the video. */
const ReelsTopBar: React.FC<Props> = ({
  categories,
  categoryId,
  onSelectCategory,
  onBack,
}) => {
  const t = useTranslations("Reels");
  const chip = (active: boolean) =>
    cn(
      "shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold backdrop-blur-md transition-colors",
      active
        ? "bg-hongbao-gold-300 font-extrabold text-hongbao-red-800"
        : "bg-[#2a0a0a]/35 text-white ring-1 ring-white/20",
    );

  return (
    <div className="pointer-events-none absolute inset-x-2 top-2 z-20 bg-gradient-to-b from-[#2a0a0a]/60 to-transparent px-3 pb-6 pt-3 sm:inset-x-0 sm:top-6 sm:flex sm:justify-center sm:bg-none">
      <div className="pointer-events-auto flex max-w-full items-center gap-2">
        <button
          type="button"
          onClick={onBack}
          aria-label={t("back_to_feed")}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#2a0a0a]/35 text-white ring-1 ring-white/20 backdrop-blur-md"
        >
          <CaretLeftIcon size={18} weight="bold" />
        </button>
        <nav
          aria-label={t("categories_aria")}
          className="flex min-w-0 gap-2 overflow-x-auto pr-6 [mask-image:linear-gradient(to_right,black_calc(100%-32px),transparent)] [scrollbar-width:none] sm:pr-0 sm:[mask-image:none]"
        >
          <button
            type="button"
            onClick={() => onSelectCategory()}
            className={chip(!categoryId)}
          >
            {t("for_you")}
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelectCategory(c.id)}
              className={chip(categoryId === c.id)}
            >
              {c.name}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
};

export default ReelsTopBar;
