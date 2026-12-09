import { Stack, Text } from "@mantine/core";
import React from "react";

interface Props {
  id: string;
  title: string;
  className?: string;
  children: React.ReactNode;
}

/** Labelled link group - a `<nav>` so screen readers can jump between sections. */
const FooterColumn: React.FC<Props> = ({ id, title, className, children }) => {
  return (
    <nav aria-labelledby={id} className={className}>
      <Stack gap="sm">
        <Text
          id={id}
          component="h2"
          size="xs"
          fw={700}
          c="#dcd3c9"
          tt="uppercase"
          className="tracking-[0.12em]!"
        >
          {title}
        </Text>
        <ul className="flex flex-col gap-2.5">{children}</ul>
      </Stack>
    </nav>
  );
};

export default FooterColumn;
