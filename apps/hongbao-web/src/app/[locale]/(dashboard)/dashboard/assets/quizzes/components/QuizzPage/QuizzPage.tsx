import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import CustomTable from "@/components/CustomTable/CustomTable";
import { DASHBOARD } from "@/constants/DashboardRoutes";
import {
  ActionIcon,
  Box,
  Button,
  Group,
  Stack,
  Text,
  TextInput,
} from "@mantine/core";
import { IconArrowRight, IconPlus, IconSearch } from "@tabler/icons-react";
import Link from "next/link";
import { TQuiz } from "@/app/[locale]/(dashboard)/dashboard/assets/quizzes/types/quiz.type";
import FilterBar from "@/components/FilterBar/FilterBar";
import EditDrawer from "@/app/[locale]/(dashboard)/dashboard/assets/quizzes/components/EditDrawer/EditDrawer";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/quizzes/components/QuizzPage/useContainer";

const QuizzPage = () => {
  const {
    open,
    opened,
    quizzes,
    isLoading,
    isFetching,
    searchInputProps,
    hasFilters,
    clearFilters,
  } = useContainer();
  return (
    <>
      <Stack p={10}>
        <Group justify="space-between">
          <CustomBreadCrumb
            title="Quizzes"
            links={[
              { label: "Dashboard", href: DASHBOARD, isActive: true },
              { label: "Quizzes", href: "", isActive: false },
            ]}
          />
          <Button
            leftSection={<IconPlus />}
            onClick={() => {
              open();
            }}
          >
            Create New Quizz
          </Button>
        </Group>

        <Box>
          <CustomTable<TQuiz>
            isLoading={isLoading}
            emptyLabel={
              hasFilters ? "No quizzes match these filters" : "No quizzes yet"
            }
            header={
              <FilterBar
                total={quizzes?.length ?? 0}
                noun={["quiz", "quizzes"]}
                isLoading={isLoading}
                isFetching={isFetching}
                hasFilters={hasFilters}
                onClear={clearFilters}
              >
                <TextInput
                  label="Search"
                  placeholder="Title or description, then Enter"
                  leftSection={<IconSearch size={16} />}
                  {...searchInputProps}
                />
              </FilterBar>
            }
            onTableRowClick={(d) => {
              open(d.id);
            }}
            rows={quizzes}
            columns={[
              {
                id: "title",
                header: "Title",
                element: (v) => {
                  return <>{v?.title}</>;
                },
                columnClass: "min-w-[80px]! max-w-[120px]!",
              },
              {
                id: "description",
                header: "Description",
                element: (v) => {
                  return (
                    <Text size="sm" lineClamp={2}>
                      {v?.description || "-"}
                    </Text>
                  );
                },
              },
              {
                id: "action",
                header: "Actions",
                headerClass: "text-right!",
                element: (v) => {
                  return (
                    <Group justify="end">
                      <ActionIcon
                        component={Link}
                        href={`quizzes/${v.id}/questions`}
                        onClick={(e) => {
                          e.stopPropagation();
                        }}
                        variant="transparent"
                        title="Manage Questions"
                      >
                        <IconArrowRight />
                      </ActionIcon>
                    </Group>
                  );
                },
              },
            ]}
          />
        </Box>
      </Stack>
      {opened && <EditDrawer />}
    </>
  );
};

export default QuizzPage;
