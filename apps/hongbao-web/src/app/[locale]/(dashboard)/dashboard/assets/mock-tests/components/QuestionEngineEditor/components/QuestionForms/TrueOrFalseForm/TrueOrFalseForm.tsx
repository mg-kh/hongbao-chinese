import CustomRichTextEditor from "@/components/Inputs/CustomRichTextEditor/CustomRichTextEditor";
import CustomTextInput from "@/components/Inputs/CustomTextInput/CustomTextInput";
import { Radio, Text, ThemeIcon } from "@mantine/core";
import { IconCheck, IconX } from "@tabler/icons-react";
import { Controller } from "react-hook-form";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/components/QuestionForms/TrueOrFalseForm/useContainer";

const TrueOrFalseForm = () => {
  const { control, options } = useContainer();
  return (
    <div className="flex flex-col gap-5">
      <CustomTextInput
        control={control}
        name="title"
        className="w-full!"
        label="Title"
        placeholder="Choose true or false"
      />
      <CustomRichTextEditor
        control={control}
        name="data.question"
        label="Question"
      />
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-0.5">
          <Text fw={600}>Correct answer</Text>
          <Text size="xs" c="dimmed">
            The options are always True and False. Pick the correct one.
          </Text>
        </div>
        <Controller
          control={control}
          name="data.answer"
          render={({ field: { value, onChange }, fieldState }) => (
            <Radio.Group
              value={value ?? ""}
              onChange={onChange}
              error={fieldState.error?.message}
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {options.map((o, i) => {
                  // First option is True, second is False.
                  const isTrue = i === 0;
                  const selected = value === o.value;
                  const color = isTrue ? "green" : "red";
                  return (
                    <Radio.Card
                      key={o.value}
                      value={o.value}
                      radius="md"
                      p="md"
                      style={
                        selected
                          ? {
                              borderColor: `var(--mantine-color-${color}-6)`,
                              boxShadow: `0 0 0 1px var(--mantine-color-${color}-6)`,
                            }
                          : undefined
                      }
                    >
                      <div className="flex items-center gap-3">
                        <ThemeIcon
                          size="lg"
                          radius="md"
                          color={color}
                          variant={selected ? "filled" : "light"}
                        >
                          {isTrue ? (
                            <IconCheck size={18} />
                          ) : (
                            <IconX size={18} />
                          )}
                        </ThemeIcon>
                        <Text fw={600} className="flex-1">
                          {o.label}
                        </Text>
                      </div>
                    </Radio.Card>
                  );
                })}
              </div>
            </Radio.Group>
          )}
        />
      </div>
    </div>
  );
};

export default TrueOrFalseForm;
