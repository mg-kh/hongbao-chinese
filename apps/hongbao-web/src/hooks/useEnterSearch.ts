import React, { useState } from "react";

/**
 * A search box that only searches on Enter. `value` is what is typed,
 * `search` is what was last submitted (trimmed) and what to send to the API.
 * Emptying the box clears the search straight away, without needing Enter.
 * `onSearch` runs whenever `search` changes, e.g. to go back to page 1.
 */
const useEnterSearch = (onSearch?: () => void) => {
  const [value, setValue] = useState("");
  const [search, setSearch] = useState("");

  const apply = (next: string) => {
    if (next === search) return;
    setSearch(next);
    onSearch?.();
  };

  const inputProps = {
    value,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      const next = e.currentTarget.value;
      setValue(next);
      if (!next.trim()) apply("");
    },
    onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") apply(value.trim());
    },
  };

  const reset = () => {
    setValue("");
    setSearch("");
  };

  return { search, inputProps, reset };
};

export default useEnterSearch;
