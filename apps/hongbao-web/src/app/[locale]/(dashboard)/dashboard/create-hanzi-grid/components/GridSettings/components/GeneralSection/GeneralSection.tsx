import { Paper, SimpleGrid, Text } from "@mantine/core";
import { useFormContext } from "react-hook-form";
import CustomSwitch from "@/components/Inputs/CustomSwitch/CustomSwitch";
import CustomTextInput from "@/components/Inputs/CustomTextInput/CustomTextInput";
import { FormField } from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/schemas/CreateHanziGridSchema";

const GeneralSection = () => {
  const { control } = useFormContext<FormField>();
  return (
    <Paper withBorder p="md" radius="md" bg="var(--hb-surface)">
      <Text fw={600} mb={4}>
        Worksheet header
      </Text>
      <Text size="xs" c="dimmed" mb="sm">
        Shown at the top of every page.
      </Text>
      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
        <CustomTextInput control={control} name="website_name" label="Title" />
        <CustomTextInput
          control={control}
          name="website_type"
          label="Subtitle"
        />
      </SimpleGrid>
      <CustomSwitch
        control={control}
        name="hide_pinyin"
        label="Hide pinyin"
        mt="md"
      />
    </Paper>
  );
};

export default GeneralSection;
