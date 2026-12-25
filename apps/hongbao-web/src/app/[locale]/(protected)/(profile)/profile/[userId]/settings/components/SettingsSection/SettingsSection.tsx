import { Paper, Text } from "@mantine/core";
import React from "react";

interface Props {
  /** Anchor id, so the section can be linked to (e.g. `#password`). */
  id?: string;
  icon: React.ReactNode;
  title: string;
  description?: string;
  /** Full-bleed content above the body (e.g. the profile banner). */
  cover?: React.ReactNode;
  /**
   * Leave out the icon + heading row when the cover already makes the
   * section obvious (the profile card's banner + avatar). The title is still
   * the section's accessible name.
   */
  hideHeader?: boolean;
  /** Action bar pinned to the bottom of the card (save / discard). */
  footer?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * One settings card: icon + heading, body, optional action footer. Every
 * section on the settings page uses it so they share spacing and chrome.
 */
const SettingsSection: React.FC<Props> = ({
  id,
  icon,
  title,
  description,
  cover,
  hideHeader = false,
  footer,
  children,
}) => {
  const headingId = id && !hideHeader ? `${id}-heading` : undefined;

  return (
    <Paper
      component="section"
      id={id}
      aria-labelledby={headingId}
      aria-label={headingId ? undefined : title}
      withBorder
      bdrs={20}
      className="overflow-hidden! border-gray-200! bg-surface! shadow-sm! scroll-mt-24!"
    >
      {cover}

      <div className="flex flex-col gap-5 p-5 sm:p-7">
        {!hideHeader && (
          <div className="flex items-start gap-3">
            <div className="flex items-center justify-center shrink-0 w-10 h-10 rounded-xl bg-hongbao-red-50 text-hongbao-red-600 dark:text-night-red">
              {icon}
            </div>
            <div className="min-w-0 flex-1">
              <Text
                id={headingId}
                component="h3"
                fw={700}
                className="leading-tight!"
              >
                {title}
              </Text>
              {description && (
                <Text size="sm" c="dimmed" mt={2}>
                  {description}
                </Text>
              )}
            </div>
          </div>
        )}

        {children}
      </div>

      {footer && (
        <div className="flex flex-col-reverse sm:flex-row sm:items-center gap-3 border-t border-gray-100 bg-gray-50/60 px-5 py-3.5 sm:px-7">
          {footer}
        </div>
      )}
    </Paper>
  );
};

export default SettingsSection;
