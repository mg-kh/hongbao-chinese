"use client";

import { TReelCategory } from "@/types/reel.type";
import { useMemo, useState } from "react";

const useContainer = (categories: TReelCategory[], categoryId?: string) => {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q
      ? categories.filter((c) => c.name.toLowerCase().includes(q))
      : categories;
  }, [categories, search]);

  const closeSheet = () => {
    setSheetOpen(false);
    setSearch("");
  };

  return {
    selectedName: categories.find((c) => c.id === categoryId)?.name,
    sheetOpen,
    openSheet: () => setSheetOpen(true),
    closeSheet,
    search,
    setSearch,
    filtered,
  };
};

export default useContainer;
