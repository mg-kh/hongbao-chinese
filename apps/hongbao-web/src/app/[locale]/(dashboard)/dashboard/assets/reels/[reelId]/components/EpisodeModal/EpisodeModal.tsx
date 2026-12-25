import CustomImageUpload from "@/components/Inputs/CustomImageUpload/CustomImageUpload";
import CustomNumberInput from "@/components/Inputs/CustomNumberInput/CustomNumberInput";
import CustomSwitch from "@/components/Inputs/CustomSwitch/CustomSwitch";
import CustomTextArea from "@/components/Inputs/CustomTextArea/CustomTextArea";
import CustomTextInput from "@/components/Inputs/CustomTextInput/CustomTextInput";
import DropDownInput from "@/components/Inputs/DropDownInput/DropDownInput";
import { Box, Button, Group, Modal, SimpleGrid, Stack, Text } from "@mantine/core";
import { useState } from "react";
import ReelVideoUpload from "@/app/[locale]/(dashboard)/dashboard/assets/reels/components/ReelVideoUpload/ReelVideoUpload";
import useContainer, {
  EpisodeModalProps,
} from "@/app/[locale]/(dashboard)/dashboard/assets/reels/[reelId]/components/EpisodeModal/useContainer";

const EpisodeModal: React.FC<EpisodeModalProps> = (props) => {
  const {
    form,
    isEdit,
    isPending,
    isDeletePending,
    handleFormSubmit,
    handleDelete,
    handleDuration,
    seasonOptions,
  } = useContainer(props);
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <Modal
      opened
      onClose={props.onClose}
      title={isEdit ? "Edit episode" : "Add episode"}
      size="lg"
      centered
    >
      <form onSubmit={handleFormSubmit}>
        <Stack>
          <SimpleGrid cols={{ base: 1, sm: 2 }}>
            <DropDownInput
              control={form.control}
              name="seasonId"
              label="Season"
              data={seasonOptions}
              allowDeselect={false}
              withAsterisk
            />
            <CustomNumberInput
              control={form.control}
              name="number"
              label="Episode number"
              min={1}
              max={9999}
              allowDecimal={false}
              withAsterisk
            />
          </SimpleGrid>
          <CustomTextInput
            control={form.control}
            name="title"
            label="Title"
            withAsterisk
          />
          <CustomTextArea
            control={form.control}
            name="description"
            label="Caption"
            description="Shown over the video, e.g. the phrase and its pinyin."
            maxLength={2000}
            rows={3}
          />
          <Box>
            <Text size="sm" fw={500} mb={6}>
              Video{" "}
              <Text span c="red">
                *
              </Text>
            </Text>
            <ReelVideoUpload
              control={form.control}
              name="videoUrl"
              onDuration={handleDuration}
            />
          </Box>
          <SimpleGrid cols={{ base: 1, sm: 2 }}>
            <CustomImageUpload
              control={form.control}
              name="thumbnailUrl"
              label="Thumbnail"
              description="Optional poster shown before the video loads."
              previewWidth={90}
            />
            <Stack>
              <CustomNumberInput
                control={form.control}
                name="duration"
                label="Duration (seconds)"
                description="Filled in from the video."
                min={0}
                allowDecimal={false}
              />
              <CustomSwitch
                control={form.control}
                name="published"
                label="Published"
              />
            </Stack>
          </SimpleGrid>
          <Group justify="space-between">
            {isEdit ? (
              confirmDelete ? (
                <Group gap={8}>
                  <Text size="sm">Delete this episode?</Text>
                  <Button
                    color="red"
                    size="xs"
                    loading={isDeletePending}
                    onClick={handleDelete}
                  >
                    Delete
                  </Button>
                  <Button
                    variant="default"
                    size="xs"
                    onClick={() => setConfirmDelete(false)}
                  >
                    Keep
                  </Button>
                </Group>
              ) : (
                <Button
                  variant="subtle"
                  color="red"
                  onClick={() => setConfirmDelete(true)}
                >
                  Delete episode
                </Button>
              )
            ) : (
              <span />
            )}
            <Group gap={8}>
              <Button variant="default" onClick={props.onClose}>
                Cancel
              </Button>
              <Button type="submit" loading={isPending}>
                Save
              </Button>
            </Group>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
};

export default EpisodeModal;
