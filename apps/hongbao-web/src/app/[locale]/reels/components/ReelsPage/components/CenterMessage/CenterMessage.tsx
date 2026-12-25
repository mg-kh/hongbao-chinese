import { cn } from "@/utils/cn";

interface Props {
  title?: string;
  body?: string;
  /** Show the red-envelope mark above the text. */
  withMark?: boolean;
  children?: React.ReactNode;
}

/** Fills the feed with a centred message (loading, empty, error, end). */
const CenterMessage: React.FC<Props> = ({ title, body, withMark, children }) => (
  <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-8 text-center">
    {withMark && (
      // a hongbao (red envelope) with its gold 福 seal
      <div
        aria-hidden
        className="mb-2 flex h-[92px] w-[72px] -rotate-6 flex-col items-center justify-center rounded-[14px] border-2 border-hongbao-gold-300 bg-gradient-to-b from-hongbao-red-500 to-hongbao-red-700 shadow-[0_0_36px_rgba(255,208,77,0.35)]"
      >
        <span
          lang="zh"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-hongbao-gold-300 text-base font-extrabold text-hongbao-red-700"
        >
          福
        </span>
      </div>
    )}
    {title && (
      <p className="m-0 text-xl font-bold text-[#2a1416] dark:text-[#ece4da]">
        {title}
      </p>
    )}
    {body && (
      <p
        className={cn(
          "m-0 max-w-xs text-sm leading-relaxed text-gray-600 dark:text-gray-400",
        )}
      >
        {body}
      </p>
    )}
    {children}
  </div>
);

export default CenterMessage;
