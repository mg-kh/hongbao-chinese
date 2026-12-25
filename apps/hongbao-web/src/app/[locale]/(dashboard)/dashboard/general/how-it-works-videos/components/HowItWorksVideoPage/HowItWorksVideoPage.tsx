import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import BooleanChip from "@/components/BooleanChip/BooleanChip";
import CustomTable from "@/components/CustomTable/CustomTable";
import { DASHBOARD } from "@/constants/DashboardRoutes";
import {
  ActionIcon,
  Anchor,
  Badge,
  Box,
  Button,
  Group,
  Stack,
  Text,
} from "@mantine/core";
import { IconExternalLink, IconPencil, IconPlus } from "@tabler/icons-react";
import { THowItWorksVideoRes } from "@/app/[locale]/(dashboard)/dashboard/general/types/general.type";
import EditDrawer from "@/app/[locale]/(dashboard)/dashboard/general/how-it-works-videos/components/EditDrawer/EditDrawer";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/general/how-it-works-videos/components/HowItWorksVideoPage/useContainer";

const HowItWorksVideoPage = () => {
  const { open, opened, howItWorksVideos, isLoading } = useContainer();

  return (
    <>
      <Stack p={10}>
        <Group justify="space-between">
          <CustomBreadCrumb
            title="How It Works Videos"
            links={[
              { label: "Dashboard", href: DASHBOARD, isActive: true },
              { label: "How It Works Videos", href: "", isActive: false },
            ]}
          />
          <Button leftSection={<IconPlus />} onClick={() => open()}>
            Add Video
          </Button>
        </Group>

        <Box>
          <CustomTable<THowItWorksVideoRes>
            isLoading={isLoading}
            onTableRowClick={(d) => open(d.id)}
            rows={howItWorksVideos}
            columns={[
              {
                id: "title",
                header: "Title",
                element: (v) => <Text>{v.title}</Text>,
                columnClass: "min-w-[120px]! max-w-[220px]!",
              },
              {
                id: "url",
                header: "Video",
                element: (v) => (
                  <Anchor
                    href={v.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    size="sm"
                    lineClamp={1}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex! items-center! gap-1! max-w-[320px]!"
                  >
                    {v.url}
                    <IconExternalLink size={14} className="shrink-0!" />
                  </Anchor>
                ),
              },
              {
                id: "description",
                header: "Description",
                element: (v) => (
                  <Text size="sm" lineClamp={2}>
                    {v.description || "-"}
                  </Text>
                ),
              },
              {
                id: "sortOrder",
                header: "Order",
                element: (v) => <>{v.sortOrder}</>,
              },
              {
                id: "showOnHomePage",
                header: "Home page",
                element: (v) =>
                  v.showOnHomePage ? (
                    <Badge color="blue" variant="light">
                      Shown
                    </Badge>
                  ) : (
                    <>-</>
                  ),
              },
              {
                id: "status",
                header: "Status",
                element: (v) => (
                  <BooleanChip
                    value={v.isActive}
                    trueLabel="Active"
                    falseLabel="Inactive"
                  />
                ),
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

export default HowItWorksVideoPage;
