import { TExamConfirm } from "@/app/[locale]/(protected)/(mock-test)/profile/[userId]/mock-tests/[mockTestId]/quiz/[quizId]/components/PlaygroundPage/types/mock-test-play.type";
import useContainer from "@/app/[locale]/(protected)/(mock-test)/profile/[userId]/mock-tests/[mockTestId]/quiz/[quizId]/components/PlaygroundPage/components/ExamConfirmModal/useContainer";
import BaseModal from "@/components/Modals/BaseModal/BaseModal";
import { Button, Text } from "@mantine/core";
import { WarningCircleIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  kind: TExamConfirm;
  /** Unanswered questions in the part (next) or the whole test (submit). */
  unansweredCount: number;
  onClose: () => void;
  onConfirm: () => void;
  /** The confirmed step is in flight (submitting for grading). */
  loading?: boolean;
}

/** One dialog for the three irreversible steps: next part, submit, exit. */
const ExamConfirmModal: React.FC<Props> = ({
  kind,
  unansweredCount,
  onClose,
  onConfirm,
  loading = false,
}) => {
  const t = useTranslations("MockTestPlay.Exam");
  const { shown, isExit } = useContainer(kind);

  return (
    <BaseModal opened={!!kind} onClose={onClose} centered radius="lg">
      <div className="flex! flex-col! gap-4! p-1!">
        <div className="flex! flex-col! gap-1.5!">
          <Text fw={800} size="lg" c="gray.9">
            {t(`confirm_${shown}_title`)}
          </Text>
          <Text size="sm" c="gray.6" className="leading-relaxed!">
            {t(`confirm_${shown}_body`)}
          </Text>
        </div>

        {!isExit && unansweredCount > 0 && (
          <div className="flex! items-center! gap-2! rounded-xl! bg-hongbao-gold-50! p-3! text-hongbao-gold-800! dark:text-night-gold!">
            <WarningCircleIcon size={18} weight="fill" className="shrink-0!" />
            <Text size="sm" fw={600}>
              {t("unanswered_warning", { count: unansweredCount })}
            </Text>
          </div>
        )}

        <div className="flex! flex-col-reverse! gap-2! sm:flex-row! sm:justify-end!">
          <Button variant="default" radius="md" onClick={onClose}>
            {t("keep_working")}
          </Button>
          <Button
            radius="md"
            color={isExit ? "gray" : "hongbao-red"}
            onClick={onConfirm}
            loading={loading}
          >
            {t(`confirm_${shown}`)}
          </Button>
        </div>
      </div>
    </BaseModal>
  );
};

export default ExamConfirmModal;
