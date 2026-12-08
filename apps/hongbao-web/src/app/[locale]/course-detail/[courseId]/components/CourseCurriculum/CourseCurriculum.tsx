import CurriculumRow from "@/app/[locale]/course-detail/[courseId]/components/CurriculumRow/CurriculumRow";
import {
  TCourseLesson,
  TQuiz,
} from "@/hooks/global-data-fetching/useCourseDetail";
import { Accordion, Box, Button, Text } from "@mantine/core";
import { SealQuestionIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";
import useContainer, { FINAL_ASSESSMENT_VALUE } from "@/app/[locale]/course-detail/[courseId]/components/CourseCurriculum/useContainer";

interface Props {
  lessons: TCourseLesson[];
  quizzes: TQuiz[];
}

const CourseCurriculum: React.FC<Props> = ({ lessons, quizzes }) => {
  const t = useTranslations("CourseDetail.PageComponent");
  const { openItems, setOpenItems, isAllOpen, toggleAll, getLessonItemCount } =
    useContainer(lessons, quizzes);

  return (
    <section className="flex! flex-col! gap-4!">
      <div className="flex! items-end! justify-between! gap-3!">
        <Text component="h2" fw={800} className="text-xl! sm:text-2xl!">
          {t("course_curriculum")}
        </Text>
        <Button
          variant="subtle"
          color="hongbao-red"
          size="compact-sm"
          onClick={toggleAll}
        >
          {isAllOpen ? t("collapse_all") : t("expand_all")}
        </Button>
      </div>

      <Accordion
        variant="contained"
        radius={18}
        chevronPosition="right"
        multiple
        value={openItems}
        onChange={setOpenItems}
        classNames={{
          root: "overflow-hidden! bg-surface!",
          item: "border-gray-200! bg-surface! data-[active]:bg-hongbao-cream-50/40!",
          control: "hover:bg-hongbao-cream-50/60!",
          panel: "border-t! border-gray-100!",
        }}
      >
        {lessons.map((lesson, index) => (
          <Accordion.Item key={lesson.id} value={lesson.id}>
            <Accordion.Control>
              <div className="flex! items-center! gap-3.5!">
                <Box className="flex! h-10! w-10! shrink-0! items-center! justify-center! rounded-xl! bg-gradient-to-br! from-hongbao-red-500! to-hongbao-maroon-600! text-sm! font-bold! text-white! shadow-sm! shadow-hongbao-red-500/30!">
                  {index + 1}
                </Box>
                <div className="flex! min-w-0! flex-col! gap-0.5!">
                  <Text
                    size="10px"
                    fw={700}
                    c="var(--hb-accent-text)"
                    className="uppercase! tracking-[0.14em]!"
                  >
                    {t("module_n", { n: index + 1 })}
                  </Text>
                  <Text fw={700} size="sm">
                    {lesson.title}
                  </Text>
                  <Text size="xs" c="gray.6">
                    {t("items", { count: getLessonItemCount(lesson) })}
                  </Text>
                </div>
              </div>
            </Accordion.Control>
            <Accordion.Panel>
              <div className="flex! flex-col! gap-1! pt-2!">
                {lesson?.subLessons?.map((sublesson) => (
                  <div key={sublesson?.title}>
                    {sublesson?.title && (
                      <div className="flex! items-center! gap-2! px-2! pt-3! pb-1!">
                        <span className="h-3.5! w-1! rounded-full! bg-gradient-to-b! from-hongbao-red-400! to-hongbao-gold-400!" />
                        <Text
                          size="xs"
                          fw={700}
                          c="gray.5"
                          className="uppercase! tracking-wide!"
                        >
                          {sublesson.title}
                        </Text>
                      </div>
                    )}
                    {sublesson?.videos?.map((v) => (
                      <CurriculumRow
                        key={v?.id}
                        title={v?.title}
                        type="video"
                      />
                    ))}
                    {sublesson?.quizzes?.map((q) => (
                      <CurriculumRow key={q.id} title={q.title} type="quiz" />
                    ))}
                  </div>
                ))}
                {lesson?.quizzes?.map((q) => (
                  <CurriculumRow key={q.id} title={q?.title} type="quiz" />
                ))}
              </div>
            </Accordion.Panel>
          </Accordion.Item>
        ))}

        {quizzes.length > 0 && (
          <Accordion.Item value={FINAL_ASSESSMENT_VALUE}>
            <Accordion.Control>
              <div className="flex! items-center! gap-3.5!">
                <Box className="flex! h-10! w-10! shrink-0! items-center! justify-center! rounded-xl! bg-gradient-to-br! from-hongbao-gold-500! to-hongbao-orange-600! text-white! shadow-sm! shadow-hongbao-gold-500/30!">
                  <SealQuestionIcon size={18} weight="fill" />
                </Box>
                <div className="flex! flex-col! gap-0.5!">
                  <Text
                    size="10px"
                    fw={700}
                    c="var(--hb-gold-text)"
                    className="uppercase! tracking-[0.14em]!"
                  >
                    {t("assessment")}
                  </Text>
                  <Text fw={700} size="sm">
                    {t("final_assessment")}
                  </Text>
                  <Text size="xs" c="gray.6">
                    {t("quizzes_lower", { count: quizzes.length })}
                  </Text>
                </div>
              </div>
            </Accordion.Control>
            <Accordion.Panel>
              <div className="flex! flex-col! pt-2!">
                {quizzes.map((q) => (
                  <CurriculumRow key={q.id} title={q.title} type="quiz" />
                ))}
              </div>
            </Accordion.Panel>
          </Accordion.Item>
        )}
      </Accordion>
    </section>
  );
};

export default CourseCurriculum;
