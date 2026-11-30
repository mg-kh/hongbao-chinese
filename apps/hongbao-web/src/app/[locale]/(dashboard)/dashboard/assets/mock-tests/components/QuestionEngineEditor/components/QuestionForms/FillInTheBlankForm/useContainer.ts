import { useFormContext } from "react-hook-form";

const useContainer = () => {
  const { control } = useFormContext();
  return { control };
};

export default useContainer;
