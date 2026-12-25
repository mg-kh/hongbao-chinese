import { useDisclosure } from "@mantine/hooks";

const useContainer = () => {
  // Inline (mobile) panel only: starts collapsed, closes after a jump.
  const [opened, { toggle, close }] = useDisclosure(false);

  return { opened, toggle, close };
};

export default useContainer;
