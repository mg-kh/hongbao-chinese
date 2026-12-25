import RubyButtonComponent from "@/components/Buttons/RubyButtonComponent/RubyButtonComponent";
import StrokeArrows from "@/components/HanziPractice/components/StrokeArrows/StrokeArrows";
import {
  Box,
  Button,
  Flex,
  Paper,
  Stack,
  Tabs,
  TextInput,
} from "@mantine/core";
import { IconArrowUpRight } from "@tabler/icons-react";
import HanziWriter from "hanzi-writer";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

const sampleChars = ["随", "游", "勤", "稳", "警"];

/** Writer size / padding - shared with the stroke-arrow overlay so they line up. */
const WRITER_SIZE = 200;
const WRITER_PADDING = 5;

const StrokeStyle = () => {
  const t = useTranslations("Home.StrokeStyle");
  const [input, setInput] = useState("随");
  const [char, setChar] = useState("随");
  const targetRef = useRef<HTMLDivElement>(null);
  // stroke centre-lines of the loaded character, for the direction arrows
  const [strokeData, setStrokeData] = useState<{
    char: string;
    medians: number[][][];
  } | null>(null);
  const [showArrows, setShowArrows] = useState(true);

  useEffect(() => {
    const container = targetRef.current;
    if (!container || !char) return;

    // Clear previous writer
    container.innerHTML = "";
    let cancelled = false;

    const writer = HanziWriter.create(container, char, {
      width: WRITER_SIZE,
      height: WRITER_SIZE,
      padding: WRITER_PADDING,
      strokeAnimationSpeed: 1,
      delayBetweenStrokes: 100,
      delayBetweenLoops: 3000,
      onLoadCharDataSuccess: (data) => {
        if (!cancelled) setStrokeData({ char, medians: data.medians });
      },
    });

    writer.loopCharacterAnimation();

    return () => {
      cancelled = true;
      container.innerHTML = "";
    };
  }, [char]);

  const handleUpdate = () => {
    const firstChar = input.trim().slice(0, 1);

    if (!firstChar) return;

    setChar(firstChar);
  };

  return (
    <Box p={10}>
      <Stack gap="md">
        <Flex gap={10}>
          <Flex
            pos="relative"
            bg="var(--hb-tint-cream)"
            w="100%"
            bdrs={15}
            align={"center"}
            justify={"center"}
          >
            <Button
              pos="absolute"
              top={8}
              right={8}
              className="z-10!"
              size="compact-xs"
              radius="xl"
              variant={showArrows ? "filled" : "light"}
              color="hongbao-red"
              leftSection={<IconArrowUpRight size={12} />}
              onClick={() => setShowArrows((v) => !v)}
              aria-pressed={showArrows}
            >
              {t(showArrows ? "hide_guide" : "show_guide")}
            </Button>
            <Box pos="relative" w={WRITER_SIZE} h={WRITER_SIZE}>
              {/* hanzi-writer owns this node's children - keep the overlay a sibling */}
              <Box ref={targetRef} w="100%" h="100%" />
              {showArrows && strokeData?.char === char && (
                <StrokeArrows
                  key={char}
                  medians={strokeData.medians}
                  size={WRITER_SIZE}
                  padding={WRITER_PADDING}
                />
              )}
            </Box>
          </Flex>
          <Paper
            bg="var(--hb-tint-cream)"
            bdrs={15}
            p={10}
            className="flex-1!"
            withBorder
          >
            <Tabs variant="pills" value={char} orientation="vertical">
              <Tabs.List w={"100%"}>
                {sampleChars?.map((c) => {
                  return (
                    <Tabs.Tab
                      key={c}
                      bdrs={15}
                      value={c}
                      color="hongbao-cream.9"
                      onClick={() => {
                        setChar(c);
                        setInput(c);
                      }}
                      className="w-full! text-lg!"
                    >
                      {c}
                    </Tabs.Tab>
                  );
                })}
              </Tabs.List>
            </Tabs>
          </Paper>
        </Flex>

        <Flex gap={10} className="flex-col! sm:flex-row!">
          <TextInput
            value={input}
            size="lg"
            radius={15}
            variant="filled"
            placeholder={t("input_placeholder")}
            styles={{
              input: {
                "--input-bd": "var(--mantine-color-hongbao-red-1)",
                "--input-bg": "var(--mantine-color-white)",
              },
            }}
            onChange={(e) => {
              setInput(e.currentTarget.value);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleUpdate();
              }
            }}
            className="flex-1"
          />

          <Flex gap={10} className="shrink-0!">
            <RubyButtonComponent
              size="lg"
              onClick={handleUpdate}
              className="flex-1! sm:flex-none!"
            >
              {t("update")}
            </RubyButtonComponent>
          </Flex>
        </Flex>
      </Stack>
    </Box>
  );
};

export default StrokeStyle;
