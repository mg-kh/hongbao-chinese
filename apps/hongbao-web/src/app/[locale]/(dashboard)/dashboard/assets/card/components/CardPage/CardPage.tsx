import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import TablePagination from "@/components/TablePagination/TablePagination";
import CustomTable from "@/components/CustomTable/CustomTable";
import DropDownInput from "@/components/Inputs/DropDownInput/DropDownInput";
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
import {
  IconFileImport,
  IconPencil,
  IconPlus,
  IconSearch,
} from "@tabler/icons-react";
import { TCardRes } from "@/app/[locale]/(dashboard)/dashboard/assets/card/types/card.type";
import EditDrawer from "@/app/[locale]/(dashboard)/dashboard/assets/card/components/EditDrawer/EditDrawer";
import ImportCsvModal from "@/app/[locale]/(dashboard)/dashboard/assets/card/components/ImportCsvModal/ImportCsvModal";
import FilterBar from "@/components/FilterBar/FilterBar";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/card/components/CardPage/useContainer";

const CardPage = () => {
  const {
    searchInputProps,
    hasFilters,
    clearFilters,
    open,
    opened,
    cardRes,
    isLoading,
    isFetching,
    total,
    filterForm,
    flashcardDropdownData,
    flashcardDropdownDataLoading,
    params,
    setParams,
    totalPages,
    importOpened,
    openImport,
    closeImport,
  } = useContainer();
  return (
    <>
      <Stack p={10}>
        <Group justify="space-between">
          <CustomBreadCrumb
            title="Card"
            links={[
              { label: "Dashboard", href: DASHBOARD, isActive: true },
              { label: "Card", href: "", isActive: false },
            ]}
          />
          <Group gap={10}>
            <Button
              variant="light"
              leftSection={<IconFileImport />}
              onClick={openImport}
            >
              Import CSV
            </Button>
            <Button
              leftSection={<IconPlus />}
              onClick={() => {
                open();
              }}
            >
              Create New Card
            </Button>
          </Group>
        </Group>

        <Box>
          <CustomTable<TCardRes>
            isLoading={isLoading}
            noOffset={(Number(params.page) - 1) * Number(params.limit)}
            header={
              <FilterBar
                total={total}
                noun={["card", "cards"]}
                isLoading={isLoading}
                isFetching={isFetching}
                hasFilters={hasFilters}
                onClear={clearFilters}
              >
                <TextInput
                  label="Search"
                  placeholder="Word or pinyin, then press Enter"
                  leftSection={<IconSearch size={16} />}
                  {...searchInputProps}
                />
                <DropDownInput
                  control={filterForm.control}
                  name="flashcardId"
                  label="Flashcard"
                  data={flashcardDropdownData || []}
                  placeholder="All flashcards"
                  isLoading={flashcardDropdownDataLoading}
                  searchable
                  clearable
                  nothingFoundMessage="No matching flashcard"
                />
              </FilterBar>
            }
            footer={
              <TablePagination
                page={params.page}
                totalPages={totalPages}
                limit={params.limit}
                onPageChange={(page) =>
                  setParams((prev) => ({ ...prev, page }))
                }
                onLimitChange={(limit) =>
                  setParams((prev) => ({ ...prev, limit, page: 1 }))
                }
              />
            }
            emptyLabel={
              hasFilters ? "No cards match these filters" : "No cards yet"
            }
            onTableRowClick={(d) => {
              open(d.id);
            }}
            rows={cardRes || []}
            columns={[
              {
                id: "cnWord",
                header: "Word",
                element: (v) => {
                  return <>{v?.cnWord}</>;
                },
                columnClass: "min-w-[80px]! max-w-[160px]!",
              },
              {
                id: "pinyin",
                header: "Pinyin",
                element: (v) => {
                  return <>{v?.pinyin}</>;
                },
              },
              {
                id: "type",
                header: "Type",
                element: (v) => {
                  return <>{v?.type}</>;
                },
              },
              {
                id: "flashcard",
                header: "Flashcard",
                element: (v) => {
                  return <>{v?.flashcard?.name ?? "-"}</>;
                },
              },
              {
                id: "category",
                header: "Category",
                element: (v) => {
                  return <>{v?.flashcard?.category?.name ?? "-"}</>;
                },
              },
              {
                id: "meaningEn",
                header: "Meaning (EN)",
                element: (v) => {
                  return (
                    <Text size="sm" lineClamp={2}>
                      {v?.meaningEn}
                    </Text>
                  );
                },
              },
              {
                id: "meaningMm",
                header: "Meaning (MM)",
                element: (v) => {
                  return (
                    <Text size="sm" lineClamp={2}>
                      {v?.meaningMm}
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
                        onClick={() => {
                          open(v.id);
                        }}
                        variant="transparent"
                      >
                        <IconPencil />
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
      <ImportCsvModal opened={importOpened} onClose={closeImport} />
    </>
  );
};

export default CardPage;
