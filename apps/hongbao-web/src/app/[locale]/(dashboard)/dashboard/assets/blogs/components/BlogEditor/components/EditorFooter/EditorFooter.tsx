import { Button, Flex } from "@mantine/core";

interface Props {
  isEdit: boolean;
  isPending: boolean;
  onCancel: () => void;
  onDelete: () => void;
}

const EditorFooter: React.FC<Props> = ({
  isEdit,
  isPending,
  onCancel,
  onDelete,
}) => {
  return (
    <Flex
      bg="var(--hb-surface)"
      align="center"
      justify="space-between"
      className="sticky! bottom-0! z-10 mt-4!"
      p={15}
      gap={20}
      bdrs={15}
    >
      <div>
        {isEdit && (
          <Button size="lg" color="red" variant="light" onClick={onDelete}>
            Delete
          </Button>
        )}
      </div>
      <Flex gap={20}>
        <Button onClick={onCancel} size="lg" variant="outline">
          Cancel
        </Button>
        <Button size="lg" type="submit" form="blog-form" loading={isPending}>
          {isEdit ? "Save" : "Create"}
        </Button>
      </Flex>
    </Flex>
  );
};

export default EditorFooter;
