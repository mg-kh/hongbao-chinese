import { PAGE_SIZE_OPTIONS } from "@/constants/pagination";
import { Pagination, Select } from "@mantine/core";
import React from "react";

interface Props {
  /** Current page, 1-based. */
  page: number;
  totalPages: number;
  /** Rows per page, one of PAGE_SIZE_OPTIONS. */
  limit: string;
  onPageChange: (page: number) => void;
  /** The caller should also go back to page 1 here. */
  onLimitChange: (limit: string) => void;
}

/** The "Per page" select and page numbers shown under a dashboard table. */
const TablePagination: React.FC<Props> = ({
  page,
  totalPages,
  limit,
  onPageChange,
  onLimitChange,
}) => {
  return (
    <div className="flex items-center justify-end gap-2.5">
      <Select
        placeholder="Per page"
        aria-label="Rows per page"
        data={PAGE_SIZE_OPTIONS}
        w={120}
        value={limit}
        allowDeselect={false}
        onChange={(v) => v && onLimitChange(v)}
      />
      <Pagination
        size="sm"
        total={totalPages}
        value={page}
        onChange={onPageChange}
        siblings={1}
        boundaries={1}
      />
    </div>
  );
};

export default TablePagination;
