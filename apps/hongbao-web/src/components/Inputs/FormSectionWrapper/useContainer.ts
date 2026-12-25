import { useDisclosure } from "@mantine/hooks";

const useContainer = ({ defaultOpened }: { defaultOpened: boolean }) => {
  const [opened, { toggle }] = useDisclosure(defaultOpened);
  return { opened, toggle };
};

export default useContainer;
