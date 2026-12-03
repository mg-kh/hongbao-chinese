import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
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
import { TReviewFormLinkRes } from "../../../types/general.type";
import EditDrawer from "../EditDrawer/EditDrawer";
import useContainer from "./useContainer";

const ReviewFormLinkPage = () => {
  const { open, opened, reviewFormLinks, isLoading } = useContainer();

  return (
    <>
      <Stack p={10}>
        <Group justify="space-between">
          <CustomBreadCrumb
            title="Review Form Links"
            links={[
              { label: "Dashboard", href: DASHBOARD, isActive: true },
              { label: "Review Form Links", href: "", isActive: false },
            ]}
          />
          <Button leftSection={<IconPlus />} onClick={() => open()}>
            Add Review Form Link
          </Button>
        </Group>

        <Box>
          <CustomTable<TReviewFormLinkRes>
            isLoading={isLoading}
            onTableRowClick={(d) => open(d.id)}
            rows={reviewFormLinks}
            columns={[
              {
                id: "title",
                header: "Title",
                element: (v) => <Text fw={600}>{v.title}</Text>,
                columnClass: "min-w-[120px]! max-w-[220px]!",
              },
              {
                id: "url",
                header: "Link",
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
                id: "status",
                header: "Status",
                element: (v) => (
                  <Badge color={v.isActive ? "green" : "gray"} variant="light">
                    {v.isActive ? "Active" : "Inactive"}
                  </Badge>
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

export default ReviewFormLinkPage;
