import { useDisclosure } from "@mantine/hooks";
import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

type TId = number | string | undefined;

type DrawerContextType = {
  opened: boolean;
  open: (id?: TId) => void;
  close: () => void;
  toggle: () => void;
  currentId: TId;
};

const DrawerContext = createContext<DrawerContextType | null>(null);

interface Props {
  children: React.ReactNode;
}

export const useEditDrawer = () => {
  const ctx = useContext(DrawerContext);
  if (!ctx) throw new Error("useDrawer must be used inside provider");
  return ctx;
};

/** Like useEditDrawer, but null outside the provider - for components used
 * both inside and outside an edit drawer page. */
export const useOptionalEditDrawer = () => useContext(DrawerContext);

const EditDrawerProvider: React.FC<Props> = ({ children }) => {
  const [opened, { open: openDrawer, close: closeDrawer, toggle }] =
    useDisclosure(false);
  const [currentId, setCurrentId] = useState<TId>(undefined);

  const open = useCallback(
    (courseId?: TId) => {
      setCurrentId(courseId);
      openDrawer();
    },
    [openDrawer],
  );

  const close = useCallback(() => {
    setCurrentId(undefined);
    closeDrawer();
  }, [closeDrawer]);

  const value = useMemo(
    () => ({ opened, open, close, toggle, currentId }),
    [opened, open, close, toggle, currentId],
  );

  return (
    <DrawerContext.Provider value={value}>{children}</DrawerContext.Provider>
  );
};

export default EditDrawerProvider;
