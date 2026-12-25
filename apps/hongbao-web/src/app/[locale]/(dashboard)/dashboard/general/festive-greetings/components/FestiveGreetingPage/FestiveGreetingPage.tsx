import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import CustomTable from "@/components/CustomTable/CustomTable";
import { festiveGradient } from "@/components/FestiveGreetingBanner/festiveColors";
import { DASHBOARD } from "@/constants/DashboardRoutes";
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Group,
  Stack,
  Text,
} from "@mantine/core";
import { IconPencil, IconPlus } from "@tabler/icons-react";
import { TFestiveGreetingRes } from "@/app/[locale]/(dashboard)/dashboard/general/types/general.type";
import EditDrawer from "@/app/[locale]/(dashboard)/dashboard/general/festive-greetings/components/EditDrawer/EditDrawer";
import {
  FESTIVE_STATUS_BADGE,
  formatFestiveDate,
  getFestiveStatus,
} from "@/app/[locale]/(dashboard)/dashboard/general/festive-greetings/components/FestiveGreetingPage/status";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/general/festive-greetings/components/FestiveGreetingPage/useContainer";

const FestiveGreetingPage = () => {
  const { open, opened, festiveGreetings, isLoading } = useContainer();

  return (
    <>
      <Stack p={10}>
        <Group justify="space-between">
          <CustomBreadCrumb
            title="Festive Greetings"
            links={[
              { label: "Dashboard", href: DASHBOARD, isActive: true },
              { label: "Festive Greetings", href: "", isActive: false },
            ]}
          />
          <Button leftSection={<IconPlus />} onClick={() => open()}>
            Add Greeting
          </Button>
        </Group>
        <Text size="sm" c="dimmed">
          A greeting is shown as a banner at the top of the home page from its
          start date to its end date (Myanmar time). If dates overlap, the one
          that started most recently is shown.
        </Text>

        <Box>
          <CustomTable<TFestiveGreetingRes>
            isLoading={isLoading}
            onTableRowClick={(d) => open(d.id)}
            rows={festiveGreetings}
            columns={[
              {
                id: "title",
                header: "Occasion",
                element: (v) => (
                  <Group gap={10} wrap="nowrap">
                    <Box
                      aria-hidden
                      className="h-8! w-8! shrink-0! rounded-[8px]!"
                      style={{
                        background: festiveGradient(v.colorFrom, v.colorTo),
                      }}
                    />
                    <Text fw={600}>{v.title}</Text>
                  </Group>
                ),
                columnClass: "min-w-[160px]! max-w-[260px]!",
              },
              {
                id: "greeting",
                header: "Greeting",
                element: (v) => (
                  <Stack gap={0}>
                    <Text fw={700} lang="zh">
                      {v.greeting}
                    </Text>
                    {v.pinyin && (
                      <Text size="xs" c="dimmed">
                        {v.pinyin}
                      </Text>
                    )}
                  </Stack>
                ),
              },
              {
                id: "dates",
                header: "Dates",
                element: (v) => (
                  <Text size="sm" className="whitespace-nowrap!">
                    {formatFestiveDate(v.startDate)} –{" "}
                    {formatFestiveDate(v.endDate)}
                  </Text>
                ),
              },
              {
                id: "status",
                header: "Status",
                element: (v) => {
                  const badge = FESTIVE_STATUS_BADGE[getFestiveStatus(v)];
                  return (
                    <Badge color={badge.color} variant="light">
                      {badge.label}
                    </Badge>
                  );
                },
              },
              {
                id: "action",
                header: "Actions",
                headerClass: "text-right!",
                element: (v) => (
                  <Group justify="end">
                    <ActionIcon
                      onClick={(e) => {
                        e.stopPropagation();
                        open(v.id);
                      }}
                      variant="transparent"
                    >
                      <IconPencil />
                    </ActionIcon>
                  </Group>
                ),
              },
            ]}
          />
        </Box>
      </Stack>
      {opened && <EditDrawer />}
    </>
  );
};

export default FestiveGreetingPage;
