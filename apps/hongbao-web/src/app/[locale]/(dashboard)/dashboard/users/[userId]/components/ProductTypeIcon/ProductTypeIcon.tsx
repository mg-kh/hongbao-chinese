import { TGrantableType } from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/utils/access";
import { ProductType } from "@repo/shared";
import {
  BookOpenIcon,
  CardsIcon,
  ExamIcon,
  QuestionIcon,
} from "@phosphor-icons/react";

const STYLE: Record<
  TGrantableType,
  { icon: typeof BookOpenIcon; className: string }
> = {
  [ProductType.COURSE]: {
    icon: BookOpenIcon,
    className: "bg-hongbao-red-50 text-hongbao-red-600 dark:text-night-red",
  },
  [ProductType.MOCK_TEST]: {
    icon: ExamIcon,
    className:
      "bg-hongbao-orange-50 text-hongbao-orange-600 dark:text-night-orange",
  },
  [ProductType.FLASHCARD]: {
    icon: CardsIcon,
    className: "bg-hongbao-gold-50 text-hongbao-gold-700 dark:text-night-gold",
  },
};

interface Props {
  type: TGrantableType | null;
  /** Greyed out, e.g. for expired access. */
  muted?: boolean;
  size?: "sm" | "md";
}

/** Coloured tile with the course / mock test / flashcard icon. */
const ProductTypeIcon: React.FC<Props> = ({ type, muted, size = "md" }) => {
  const style = type ? STYLE[type] : null;
  const Icon = style?.icon ?? QuestionIcon;
  const box = size === "sm" ? "h-7 w-7 rounded-md" : "h-9 w-9 rounded-lg";
  return (
    <div
      className={`flex shrink-0 items-center justify-center ${box} ${
        muted || !style ? "bg-gray-100 text-gray-400" : style.className
      }`}
    >
      <Icon size={size === "sm" ? 15 : 18} weight="duotone" />
    </div>
  );
};

export default ProductTypeIcon;
