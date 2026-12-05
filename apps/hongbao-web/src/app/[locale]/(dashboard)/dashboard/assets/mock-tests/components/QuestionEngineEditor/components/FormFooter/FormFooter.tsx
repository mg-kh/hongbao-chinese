import { useRouter } from "@/i18n/navigation";
import { Button, Flex } from "@mantine/core";

interface Props {
  /** Where Cancel goes. */
  backHref: string;
}

const FormFooter: React.FC<Props> = ({ backHref }) => {
  const router = useRouter();
  return (
    <Flex
      bg="var(--hb-surface)"
      align="center"
      justify="flex-end"
      className="sticky! bottom-0! z-10"
      p={15}
      gap={20}
      bdrs={15}
    >
      <Button
        onClick={() => {
          router.push(backHref);
        }}
        size="lg"
        variant="outline"
      >
        Cancel
      </Button>
      <Button size="lg" type="submit" form="question-form">
        Submit
      </Button>
    </Flex>
  );
};

export default FormFooter;
