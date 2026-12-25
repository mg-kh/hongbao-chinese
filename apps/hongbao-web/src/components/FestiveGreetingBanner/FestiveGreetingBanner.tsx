import { cn } from "@/utils/cn";
import { Box, Image, Stack, Text } from "@mantine/core";
import { festiveGradient, festiveTextColors } from "@/components/FestiveGreetingBanner/festiveColors";

export type TFestiveGreetingContent = {
  colorFrom: string;
  colorTo: string;
  greeting: string;
  pinyin?: string | null;
  message?: string | null;
  imageUrl?: string | null;
};

interface Props {
  greeting: TFestiveGreetingContent;
  className?: string;
}

// Fixed spots so server and client render the same sparkles.
const SPARKLES = [
  { left: "8%", size: 6, delay: "0s", duration: "5s" },
  { left: "22%", size: 4, delay: "1.6s", duration: "6s" },
  { left: "38%", size: 5, delay: "3.1s", duration: "5.5s" },
  { left: "55%", size: 4, delay: "0.8s", duration: "6.5s" },
  { left: "70%", size: 6, delay: "2.4s", duration: "5s" },
  { left: "86%", size: 4, delay: "4s", duration: "6s" },
];

/**
 * Seasonal greeting card: the uploaded graphic (if any), the Chinese blessing, its pinyin and a message. Content comes from Dashboard > General >
 * Festive Greetings.
 */
const FestiveGreetingBanner: React.FC<Props> = ({ greeting, className }) => {
  const colors = festiveTextColors(greeting.colorFrom, greeting.colorTo);

  return (
    <Box
      component="section"
      aria-label={greeting.greeting}
      className={cn(
        "relative! overflow-hidden! rounded-[24px]! shadow-lg!",
        className,
      )}
      style={{
        background: festiveGradient(greeting.colorFrom, greeting.colorTo),
      }}
    >
      {/* dotted texture */}
      <Box className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.14)_1px,transparent_0)] bg-[length:20px_20px]" />

      {/* drifting sparkles */}
      <Box aria-hidden className="pointer-events-none absolute inset-0">
        {SPARKLES.map((s) => (
          <span
            key={s.left}
            className="absolute bottom-2 rounded-full opacity-0 motion-safe:animate-[festive-drift_var(--d)_ease-out_var(--delay)_infinite]"
            style={
              {
                left: s.left,
                width: s.size,
                height: s.size,
                background: colors.sparkle,
                boxShadow: `0 0 8px ${colors.sparkle}`,
                "--d": s.duration,
                "--delay": s.delay,
              } as React.CSSProperties
            }
          />
        ))}
      </Box>

      <Box className="relative! flex! items-center! gap-4! sm:gap-8! px-5! py-5! sm:px-10! sm:py-7!">
        {greeting.imageUrl && (
          <Box className="shrink-0! h-[84px]! w-[84px]! sm:h-[120px]! sm:w-[140px]! flex! items-center! justify-center!">
            <Image
              src={greeting.imageUrl}
              alt=""
              h="100%"
              w="100%"
              fit="contain"
            />
          </Box>
        )}

        <Stack gap={4} className="min-w-0!">
          <Text
            fw={800}
            lang="zh"
            c={colors.greeting}
            className="text-3xl! sm:text-5xl! leading-tight! tracking-wide! drop-shadow-[0_2px_6px_rgba(0,0,0,0.25)]!"
          >
            {greeting.greeting}
          </Text>
          {greeting.pinyin && (
            <Text
              fw={600}
              c={colors.greeting}
              className="text-sm! sm:text-base! tracking-wider! opacity-90!"
            >
              {greeting.pinyin}
            </Text>
          )}
          {greeting.message && (
            <Text
              c={colors.text}
              className="text-sm! sm:text-base! leading-relaxed! whitespace-pre-line! mt-1!"
            >
              {greeting.message}
            </Text>
          )}
        </Stack>
      </Box>
    </Box>
  );
};

export default FestiveGreetingBanner;
