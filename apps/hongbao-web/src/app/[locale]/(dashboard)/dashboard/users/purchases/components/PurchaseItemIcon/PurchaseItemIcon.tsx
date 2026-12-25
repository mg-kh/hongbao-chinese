import {
  CourseTypeIcon,
  FlashcardTypeIcon,
  MockTestTypeIcon,
} from "@/components/icons/productTypeIcons";
import { TPurchaseCardItemType } from "@/types/purchase-order.type";
import { CrownIcon, type Icon } from "@phosphor-icons/react";

const RED = "bg-hongbao-red-50 text-hongbao-red-600 dark:text-night-red";

const STYLE: Record<TPurchaseCardItemType, { icon: Icon; className: string }> =
  {
    plan: { icon: CrownIcon, className: RED },
    course: { icon: CourseTypeIcon, className: RED },
    "mock-test": {
      icon: MockTestTypeIcon,
      className:
        "bg-hongbao-orange-50 text-hongbao-orange-600 dark:text-night-orange",
    },
    flashcard: {
      icon: FlashcardTypeIcon,
      className:
        "bg-hongbao-gold-50 text-hongbao-gold-700 dark:text-night-gold",
    },
  };

interface Props {
  type: TPurchaseCardItemType;
  size?: "sm" | "md";
}

/** Coloured tile for an order line: a plan, or an older order's product. */
const PurchaseItemIcon: React.FC<Props> = ({ type, size = "md" }) => {
  const { icon: ItemIcon, className } = STYLE[type];
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-lg ${
        size === "sm" ? "h-7 w-7" : "h-9 w-9"
      } ${className}`}
    >
      <ItemIcon size={size === "sm" ? 14 : 16} weight="fill" />
    </div>
  );
};

export default PurchaseItemIcon;
