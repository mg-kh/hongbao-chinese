import QuestionCard from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/components/QuestionCard/QuestionCard";
import { decodeEscapedHtml } from "@/utils/decodeEscapedHtml";
import {
  Box,
  Button,
  Center,
  Group,
  Image,
  Loader,
  Overlay,
  Stack,
  Text,
} from "@mantine/core";
import { IconArrowsShuffle } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { FormProvider } from "react-hook-form";
import useContainer from "@/app/[locale]/components/ToolsPreviewSection/components/DailyLesson/useContainer";

/**
 * Hero "Today's lesson" tab: one random active question at a time, from
 * Dashboard > Assets > Mock Tests > Daily Lessons.
 */
const DailyLesson = () => {
  const t = useTranslations("Home.DailyLesson");
  const {
    question,
    isLoading,
    form,
    canCheck,
    handleCheck,
    result,
    handleRetry,
    handleNext,
    canvasRef,
  } = useContainer();

  if (isLoading) {
    return (
      <Center mih={260}>
        <Loader color="hongbao-red" />
      </Center>
    );
  }

  if (!question) {
    return (
      <Center mih={260} p={10}>
        <Text c="gray.6" ta="center">
          {t("empty")}
        </Text>
      </Center>
    );
  }

  return (
    <Box p={10}>
      <Stack className="relative">
        <canvas
          ref={canvasRef}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            pointerEvents: "none",
            zIndex: 9999,
          }}
        />
        <Stack gap={0}>
          <Text fw="bold" className="text-base! sm:text-xl!">
            {t("title")}
          </Text>
          <Text c={"gray.6"} size="sm">
            {t("instruction")}
          </Text>
        </Stack>

        <Stack className="relative">
          {result && (
            <Overlay
              zIndex={5}
              bg="var(--hb-tint-cream)"
              backgroundOpacity={1}
              bdrs={15}
            >
              <Center w="100%" h="100%" p={16}>
                <Stack align="center" gap={12}>
                  <Stack gap={4} align="center">
                    <Image
                      src={
                        result.isCorrect
                          ? "./assets/images/correct.svg"
                          : "./assets/images/error.svg"
                      }
                      loading="lazy"
                      w={100}
                      mx={"auto"}
                      alt=""
                    />
                    <Text fw={600} ta="center">
                      {t(result.isCorrect ? "success_message" : "error_message")}
                    </Text>
                    {!result.isCorrect && result.correct && (
                      <Text size="sm" ta="center" component="div">
                        {t("correct_answer")}{" "}
                        <span
                          className="font-semibold! [&_p]:inline! [&_p]:m-0!"
                          dangerouslySetInnerHTML={{
                            __html: decodeEscapedHtml(result.correct),
                          }}
                        />
                      </Text>
                    )}
                  </Stack>
                  <Group gap={10} justify="center">
                    {!result.isCorrect && (
                      <Button variant="default" radius="xl" onClick={handleRetry}>
                        {t("try_again")}
                      </Button>
                    )}
                    <Button
                      radius="xl"
                      color={result.isCorrect ? "green" : "hongbao-red"}
                      leftSection={<IconArrowsShuffle size={16} />}
                      onClick={handleNext}
                    >
                      {t("next_question")}
                    </Button>
                  </Group>
                </Stack>
              </Center>
            </Overlay>
          )}

          <FormProvider {...form}>
            <QuestionCard key={question.id} question={question} compact />
          </FormProvider>

          <Button
            color="hongbao-red"
            radius="xl"
            size="md"
            disabled={!canCheck}
            onClick={handleCheck}
          >
            {t("check")}
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
};

export default DailyLesson;
