import { Text } from "@mantine/core";
import React from "react";

interface Props {
  label: string;
  children: React.ReactNode;
}

/** A labelled group of settings cards ("Account", "Preferences"). */
const SettingsGroup: React.FC<Props> = ({ label, children }) => {
  return (
    <div className="flex flex-col gap-3">
      <Text
        component="h2"
        size="11px"
        fw={700}
        c="gray.5"
        className="uppercase! tracking-[0.14em]! px-1!"
      >
        {label}
      </Text>
      <div className="flex flex-col gap-4">{children}</div>
    </div>
  );
};

export default SettingsGroup;
