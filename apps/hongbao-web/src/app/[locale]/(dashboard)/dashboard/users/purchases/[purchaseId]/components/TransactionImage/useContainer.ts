import { useDisclosure } from "@mantine/hooks";

const useContainer = () => {
  const [opened, { open, close }] = useDisclosure(false);

  return { opened, open, close };
};

export default useContainer;
