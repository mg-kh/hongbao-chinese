"use client";

import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import CustomTable from "@/components/CustomTable/CustomTable";
import { DASHBOARD, REVIEW_FORM_LINKS } from "@/constants/DashboardRoutes";
import { PAGE_SIZE_OPTIONS } from "@/constants/pagination";
import { Link } from "@/i18n/navigation";
import {
  ActionIcon,
  Box,
  Button,
  Group,
  Pagination,
  Rating,
  Select,
  Stack,
  Text,
} from "@mantine/core";
import {
  IconArrowUpRight,
  IconFileImport,
  IconPencil,
  IconPlus,
} from "@tabler/icons-react";
import dayjs from "dayjs";
import { TFeedbackRes } from "../../types/feedback.type";
import EditDrawer from "../EditDrawer/EditDrawer";
import ImportCsvModal from "../ImportCsvModal/ImportCsvModal";
import useContainer from "./useContainer";

const FeedbackPage = () => {
  const {
    open,
    opened,
    feedbacks,
    isLoading,
    importOpened,
    openImport,
    closeImport,
    page,
    setPage,
    limit,
    handleLimitChange,
    totalPages,
  } = useContainer();

  return (
    <>
      <Stack p={10}>
        <Group justify="space-between">
          <CustomBreadCrumb
            title="Feedbacks"
            links={[
              { label: "Dashboard", href: DASHBOARD, isActive: true },
              { label: "Feedbacks", href: "", isActive: false },
            ]}
          />
          <Group>
            <Button
              variant="light"
              leftSection={<IconArrowUpRight />}
              component={Link}
              href={REVIEW_FORM_LINKS}
            >
              Review Form Links
            </Button>
            <Button
              variant="light"
              leftSection={<IconFileImport />}
              onClick={openImport}
            >
              Import CSV
            </Button>
            <Button leftSection={<IconPlus />} onClick={() => open()}>
              Create New Feedback
            </Button>
          </Group>
        </Group>

        <Box>
          <CustomTable<TFeedbackRes>
            isLoading={isLoading}
            onTableRowClick={(d) => open(d.id)}
            rows={feedbacks}
            noOffset={(page - 1) * Number(limit)}
            footer={
              <div className="flex items-center justify-end gap-2.5">
                <Select
                  placeholder="Per page"
                  aria-label="Rows per page"
                  data={PAGE_SIZE_OPTIONS}
                  w={120}
                  value={limit}
                  onChange={handleLimitChange}
                  allowDeselect={false}
                />
                <Pagination
                  size="lg"
                  value={page}
                  total={totalPages}
                  onChange={setPage}
                  siblings={1}
                  boundaries={1}
                />
              </div>
            }
            columns={[
              {
                id: "name",
                header: "Name",
                element: (v) => <Text>{v?.name}</Text>,
                columnClass: "min-w-[140px]!",
              },
              {
                id: "position",
                header: "Position",
                element: (v) => <>{v?.position || "-"}</>,
                columnClass: "min-w-[120px]!",
              },
              {
                id: "rating",
                header: "Rating",
                element: (v) => (
                  <Rating value={v?.rating ?? 0} readOnly size="sm" />
                ),
                columnClass: "whitespace-nowrap!",
              },
              {
                id: "content",
                header: "Feedback",
                element: (v) => (
                  <Text size="sm" lineClamp={2}>
                    {v?.content}
                  </Text>
                ),
                columnClass: "min-w-[240px]! max-w-[480px]!",
              },
              {
                id: "created_at",
                header: "Created At",
                element: (v) => (
                  <>
                    {v?.createdAt
                      ? dayjs(v.createdAt).format("DD MMM YYYY")
                      : "-"}
                  </>
                ),
                columnClass: "whitespace-nowrap!",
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
      <ImportCsvModal opened={importOpened} onClose={closeImport} />
    </>
  );
};

export default FeedbackPage;
