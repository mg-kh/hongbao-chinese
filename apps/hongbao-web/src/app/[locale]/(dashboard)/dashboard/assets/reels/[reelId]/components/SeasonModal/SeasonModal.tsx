import CustomNumberInput from "@/components/Inputs/CustomNumberInput/CustomNumberInput";
import CustomTextInput from "@/components/Inputs/CustomTextInput/CustomTextInput";
import { Button, Group, Modal, Stack } from "@mantine/core";
import useContainer, {
  SeasonModalProps,
} from "@/app/[locale]/(dashboard)/dashboard/assets/reels/[reelId]/components/SeasonModal/useContainer";

const SeasonModal: React.FC<SeasonModalProps> = (props) => {
  const { form, isPending, handleFormSubmit } = useContainer(props);

  return (
    <Modal
      opened
      onClose={props.onClose}
      title={props.season ? "Edit season" : "Add season"}
      centered
    >
      <form onSubmit={handleFormSubmit}>
        <Stack>
          <CustomNumberInput
            control={form.control}
            name="number"
            label="Season number"
            min={1}
            max={999}
            allowDecimal={false}
            withAsterisk
          />
          <CustomTextInput
            control={form.control}
            name="title"
            label="Title"
            placeholder="Optional, e.g. Ordering food"
          />
          <Group justify="end">
            <Button variant="default" onClick={props.onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={isPending}>
              Save
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
};

export default SeasonModal;
