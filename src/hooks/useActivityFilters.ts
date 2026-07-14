import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { EmailStatus } from "@/types/email";

const VALID_STATUSES: EmailStatus[] = [
  "Queued",
  "Sent",
  "Delivered",
  "Opened",
  "Clicked",
  "Bounced",
];

function parseStatus(value: string | null): EmailStatus | "all" {
  if (!value || value === "all") return "all";
  return VALID_STATUSES.includes(value as EmailStatus)
    ? (value as EmailStatus)
    : "all";
}

export function useActivityFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState(
    () => searchParams.get("q") ?? "",
  );

  const statusFilter = parseStatus(searchParams.get("status"));
  const search = searchParams.get("q") ?? "";

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          const trimmed = searchInput.trim();
          if (trimmed) next.set("q", trimmed);
          else next.delete("q");
          return next;
        },
        { replace: true },
      );
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput, setSearchParams]);

  const setStatusFilter = useCallback(
    (status: EmailStatus | "all") => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (status === "all") next.delete("status");
          else next.set("status", status);
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const clearFilters = useCallback(() => {
    setSearchInput("");
    setSearchParams({}, { replace: true });
  }, [setSearchParams]);

  const hasActiveFilters = useMemo(
    () => statusFilter !== "all" || search.trim() !== "",
    [statusFilter, search],
  );

  return {
    statusFilter,
    search,
    searchInput,
    setSearchInput,
    setStatusFilter,
    clearFilters,
    hasActiveFilters,
  };
}

export { VALID_STATUSES as ALL_STATUSES };
