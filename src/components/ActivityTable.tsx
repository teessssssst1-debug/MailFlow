import { useRef, type CSSProperties } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { formatDateTime, formatRelativeTime } from "@/lib/format";
import type { EmailMessage } from "@/types/email";
import { cn } from "@/lib/utils";

const ROW_HEIGHT = 72;
const GRID_COLS =
  "grid-cols-[minmax(140px,1.2fr)_minmax(160px,1.5fr)_120px_120px_minmax(100px,0.8fr)_minmax(90px,0.7fr)_88px]";
interface ActivityTableProps {
  messages: EmailMessage[];
  now: number;
  onSelect: (message: EmailMessage) => void;
}

function ActivityRow({
  msg,
  now,
  onSelect,
  style,
}: {
  msg: EmailMessage;
  now: number;
  onSelect: (message: EmailMessage) => void;
  style?: CSSProperties;
}) {
  const open = () => onSelect(msg);

  return (
    <div
      role="row"
      tabIndex={0}
      aria-label={`View details for message to ${msg.recipient.name}`}
      className={cn(
        "grid items-center gap-3 border-b px-4 text-sm transition-colors last:border-b-0",
        GRID_COLS,
        "cursor-pointer hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
      )}
      style={style}
      onClick={open}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      }}
    >
      <div role="cell">
        <div className="font-medium">{msg.recipient.name}</div>
        <div className="truncate text-xs text-muted-foreground">
          {msg.recipient.email}
        </div>
      </div>
      <div role="cell" className="min-w-0">
        <div className="truncate" title={msg.subject}>
          {msg.subject}
        </div>
        {msg.bounceReason && (
          <div className="mt-0.5 truncate text-xs text-destructive">
            {msg.bounceReason}
          </div>
        )}
      </div>
      <div role="cell" className="capitalize">
        {msg.category}
      </div>
      <div role="cell">
        <StatusBadge status={msg.status} />
      </div>
      <div role="cell" className="hidden font-mono text-xs md:block">
        {msg.id}
      </div>
      <div role="cell" className="hidden sm:block">
        <time
          dateTime={msg.createdAt}
          title={formatDateTime(msg.createdAt)}
          className="text-muted-foreground"
        >
          {formatRelativeTime(msg.createdAt, now)}
        </time>
      </div>
      <div role="cell">
        <Button
          variant="outline"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            open();
          }}
          aria-haspopup="dialog"
        >
          Details
        </Button>
      </div>
    </div>
  );
}

export function ActivityTable({ messages, now, onSelect }: ActivityTableProps) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: messages.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 10,
  });

  return (
    <div className="overflow-hidden rounded-md border" role="table">
      <div
        role="row"
        className={cn(
          "grid gap-3 border-b bg-muted/40 px-4 py-3 text-xs font-medium tracking-wide text-muted-foreground uppercase",
          GRID_COLS,
        )}
      >
        <div role="columnheader">Recipient</div>
        <div role="columnheader">Subject</div>
        <div role="columnheader">Type</div>
        <div role="columnheader">Status</div>
        <div role="columnheader" className="hidden md:block">
          Message ID
        </div>
        <div role="columnheader" className="hidden sm:block">
          Time
        </div>
        <div role="columnheader">
          <span className="sr-only">Actions</span>
        </div>
      </div>

      <div
        ref={parentRef}
        className={cn(
          "overflow-auto",
          messages.length > 8 ? "max-h-[560px]" : undefined,
        )}
        role="rowgroup"
      >
        <div
          style={{
            height: `${virtualizer.getTotalSize()}px`,
            position: "relative",
          }}
        >
          {virtualizer.getVirtualItems().map((virtualRow) => {
            const msg = messages[virtualRow.index];
            return (
              <ActivityRow
                key={msg.id}
                msg={msg}
                now={now}
                onSelect={onSelect}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: `${virtualRow.size}px`,
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
