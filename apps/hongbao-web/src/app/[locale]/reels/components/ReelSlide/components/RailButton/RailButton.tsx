import { cn } from "@/utils/cn";

interface Props {
  label: string;
  onClick: () => void;
  /** Highlights the button, e.g. sound on. */
  active?: boolean;
  children: React.ReactNode;
}

/**
 * A round icon button with a caption for the reel's action rail. Glass over
 * the video below `lg`; a white brand button beside the card from `lg` up.
 */
const RailButton: React.FC<Props> = ({ label, onClick, active, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    className="group flex flex-col items-center gap-1"
  >
    <span
      className={cn(
        "flex h-12 w-12 items-center justify-center rounded-full transition-all duration-200 active:scale-90",
        // over the video
        "bg-[#2a0a0a]/35 text-white ring-1 ring-white/20 backdrop-blur-md",
        // beside the card
        "lg:bg-white lg:text-hongbao-red-600 lg:ring-hongbao-red-100 lg:shadow-[0_10px_24px_-14px_rgba(140,21,21,0.55)] lg:backdrop-blur-none lg:group-hover:-translate-y-0.5 lg:group-hover:bg-hongbao-red-50",
        "dark:lg:bg-surface dark:lg:text-night-red dark:lg:ring-white/10 dark:lg:group-hover:bg-white/10",
        active &&
          "bg-hongbao-gold-300 text-hongbao-red-800 ring-hongbao-gold-200 lg:bg-hongbao-gold-300 lg:text-hongbao-red-800 lg:ring-hongbao-gold-400 dark:lg:bg-hongbao-gold-300 dark:lg:text-hongbao-red-800",
      )}
    >
      {children}
    </span>
    <span className="text-[11px] font-semibold text-white drop-shadow lg:text-[#5c3a35] lg:drop-shadow-none dark:lg:text-gray-300">
      {label}
    </span>
  </button>
);

export default RailButton;
