import { useMemo, useState } from "react";
import { Inbox, Search, X } from "lucide-react";
import { ActivityTable } from "@/components/ActivityTable";
import { MessageDrawer } from "@/components/MessageDrawer";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  ALL_STATUSES,
  useActivityFilters,
} from "@/hooks/useActivityFilters";
import { useRelativeTimeTick } from "@/hooks/useRelativeTime";
import { useMessages } from "@/hooks/useMessages";
import { filterMessages } from "@/lib/format";
import type { EmailMessage } from "@/types/email";
import { cn } from "@/lib/utils";

const Activity = () => {
  const { messages } = useMessages();
  const {
    statusFilter,
    searchInput,
    setSearchInput,
    setStatusFilter,
    clearFilters,
    hasActiveFilters,
    search,
  } = useActivityFilters();
  const now = useRelativeTimeTick();
  const [selected, setSelected] = useState<EmailMessage | null>(null);

  const filtered = useMemo(
    () => filterMessages(messages, statusFilter, search),
    [messages, statusFilter, search],
  );

  const isEmpty = messages.length === 0;
  const noMatches = !isEmpty && filtered.length === 0;

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by recipient name or email…"
              className="pl-9"
              aria-label="Search by recipient"
            />
          </div>
          {hasActiveFilters && (
            <Button variant="outline" onClick={clearFilters}>
              <X />
              Clear filters
            </Button>
          )}
        </div>

        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter by status"
        >
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              statusFilter === "all"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-muted-foreground hover:bg-muted",
            )}
          >
            All
          </button>
          {ALL_STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              aria-pressed={statusFilter === status}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                statusFilter === status
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-background text-muted-foreground hover:bg-muted",
              )}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <Card>
        <CardHeader className="sr-only">
          <CardTitle>Message activity</CardTitle>
          <CardDescription>All sent and queued messages</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {isEmpty ? (
            <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
              <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Inbox className="size-6" />
              </div>
              <h3 className="text-lg font-semibold">No messages yet</h3>
              <p className="max-w-sm text-sm text-muted-foreground">
                Messages you send from Compose will appear here. Get started by
                composing your first email.
              </p>
            </div>
          ) : noMatches ? (
            <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
              <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <Search className="size-6" />
              </div>
              <h3 className="text-lg font-semibold">No matching messages</h3>
              <p className="max-w-sm text-sm text-muted-foreground">
                No messages match your current search and status filter. Try
                adjusting your filters.
              </p>
              <Button variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            </div>
          ) : (
            <div className="p-4">
              <ActivityTable
                messages={filtered}
                now={now}
                onSelect={setSelected}
              />
            </div>
          )}
        </CardContent>
      </Card>

      <MessageDrawer message={selected} onClose={() => setSelected(null)} />
    </div>
  );
};

export default Activity;
