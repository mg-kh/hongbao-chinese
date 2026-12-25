import { Collapse, Flex, Stack, Text, UnstyledButton } from "@mantine/core";
import { CaretDownIcon } from "@phosphor-icons/react";
import React from "react";
import useContainer from "@/components/Inputs/FormSectionWrapper/useContainer";

interface Props {
  sectionTitle?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  /** Let the title row expand/collapse the section. Needs a sectionTitle. */
  collapsible?: boolean;
  defaultOpened?: boolean;
}

/**
 * Form section card. With a title it works as an accordion item: clicking the
 * title row toggles the content. Collapsed fields stay mounted, so their form
 * values and validation are kept.
 */
const FormSectionWrapper: React.FC<Props> = ({
  sectionTitle = "",
  children,
  actions,
  collapsible = true,
  defaultOpened = true,
}) => {
  const canCollapse = collapsible && !!sectionTitle;
  const { opened, toggle } = useContainer({ defaultOpened });
  const isOpen = !canCollapse || opened;

  return (
    <Stack p={20} gap={5} bg="var(--hb-surface)" bdrs={10}>
      <Flex justify="space-between" align="center" gap={10}>
        {canCollapse ? (
          <UnstyledButton
            onClick={toggle}
            aria-expanded={opened}
            className="flex! min-w-0! flex-1! items-center! gap-2!"
          >
            <CaretDownIcon
              size={14}
              weight="bold"
              className={`shrink-0! text-gray-400! transition-transform! duration-200! ${
                opened ? "" : "-rotate-90!"
              }`}
            />
            <Text c={"gray"} truncate>
              {sectionTitle}
            </Text>
          </UnstyledButton>
        ) : (
          <Text c={"gray"}>{sectionTitle}</Text>
        )}
        {isOpen && actions}
      </Flex>
      <Collapse expanded={isOpen}>
        <Stack gap={5} pt={5}>
          {children}
        </Stack>
      </Collapse>
    </Stack>
  );
};

export default FormSectionWrapper;
