import {
  FESTIVE_COLOR_SWATCHES,
  FESTIVE_GRADIENT_PRESETS,
  festiveGradient,
} from "@/components/FestiveGreetingBanner/festiveColors";
import { cn } from "@/utils/cn";
import {
  Box,
  ColorInput,
  Group,
  SimpleGrid,
  Stack,
  Text,
  UnstyledButton,
} from "@mantine/core";
import { IconCheck } from "@tabler/icons-react";
import { Controller, UseFormReturn, useWatch } from "react-hook-form";
import { TFestiveGreetingFormField } from "@/app/[locale]/(dashboard)/dashboard/general/festive-greetings/components/EditDrawer/schema";

interface Props {
  form: UseFormReturn<TFestiveGreetingFormField>;
}

const same = (a?: string, b?: string) =>
  !!a && !!b && a.toLowerCase() === b.toLowerCase();

/** Banner background: suggested gradients, or any two colours. */
const GradientPicker: React.FC<Props> = ({ form }) => {
  const { control, setValue } = form;
  const [colorFrom, colorTo] = useWatch({
    control,
    name: ["colorFrom", "colorTo"],
  });

  const pick = (from: string, to: string) => {
    const opts = { shouldDirty: true, shouldValidate: true };
    setValue("colorFrom", from, opts);
    setValue("colorTo", to, opts);
  };

  return (
    <Stack gap={10}>
      <Box>
        <Text size="sm" fw={500}>
          Background colour
        </Text>
        <Text size="xs" c="dimmed">
          Pick a suggested gradient or choose your own two colours.
        </Text>
      </Box>

      <SimpleGrid cols={{ base: 5 }} spacing={8} role="radiogroup">
        {FESTIVE_GRADIENT_PRESETS.map((p) => {
          const isSelected = same(p.from, colorFrom) && same(p.to, colorTo);
          return (
            <UnstyledButton
              key={p.name}
              role="radio"
              aria-checked={isSelected}
              aria-label={p.name}
              title={p.name}
              onClick={() => pick(p.from, p.to)}
              style={{ background: festiveGradient(p.from, p.to) }}
              className={cn(
                "relative! aspect-square! rounded-[12px]! transition-all! duration-200!",
                isSelected
                  ? "ring-3! ring-offset-2! ring-hongbao-gold-400! shadow-md!"
                  : "hover:-translate-y-0.5! hover:shadow-md!",
              )}
            >
              {isSelected && (
                <Box className="absolute! right-1! top-1! flex! h-5! w-5! items-center! justify-center! rounded-full! bg-white! text-gray-800! shadow!">
                  <IconCheck size={13} stroke={3} />
                </Box>
              )}
            </UnstyledButton>
          );
        })}
      </SimpleGrid>

      <Group grow align="flex-start">
        {(["colorFrom", "colorTo"] as const).map((name) => (
          <Controller
            key={name}
            control={control}
            name={name}
            render={({ field: { value, onChange }, fieldState }) => (
              <ColorInput
                label={name === "colorFrom" ? "Start colour" : "End colour"}
                format="hex"
                value={value}
                onChange={onChange}
                swatches={FESTIVE_COLOR_SWATCHES}
                swatchesPerRow={10}
                error={fieldState.error?.message}
                withAsterisk
              />
            )}
          />
        ))}
      </Group>
    </Stack>
  );
};

export default GradientPicker;
