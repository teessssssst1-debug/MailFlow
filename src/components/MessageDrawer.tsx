import { CircleDot } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/components/StatusBadge";
import { useRelativeTimeTick } from "@/hooks/useRelativeTime";
import { formatDateTime, formatRelativeTime } from "@/lib/format";
import type { EmailMessage } from "@/types/email";

interface MessageDrawerProps {
  message: EmailMessage | null;
  onClose: () => void;
}

export function MessageDrawer({ message, onClose }: MessageDrawerProps) {
  const now = useRelativeTimeTick();

  return (
    <Sheet open={message !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        {message && (
          <>
            <SheetHeader className="pr-8">
              <SheetTitle>Message details</SheetTitle>
              <SheetDescription className="font-mono text-xs">
                {message.id}
              </SheetDescription>
            </SheetHeader>

            <dl className="space-y-4 px-4">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Recipient
                </dt>
                <dd className="mt-1 text-sm font-medium">
                  {message.recipient.name}
                </dd>
                <dd className="text-sm text-muted-foreground">
                  {message.recipient.email}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Subject
                </dt>
                <dd className="mt-1 text-sm">{message.subject}</dd>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Type
                  </dt>
                  <dd className="mt-1 text-sm capitalize">{message.category}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Status
                  </dt>
                  <dd className="mt-1">
                    <StatusBadge status={message.status} />
                  </dd>
                </div>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Queued at
                </dt>
                <dd className="mt-1 text-sm">
                  <time dateTime={message.createdAt} title={formatDateTime(message.createdAt)}>
                    {formatRelativeTime(message.createdAt, now)}
                  </time>
                </dd>
              </div>
              {message.bounceReason && (
                <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-3">
                  <dt className="text-xs font-medium uppercase tracking-wide text-destructive">
                    Bounce reason
                  </dt>
                  <dd className="mt-1 text-sm text-destructive">
                    {message.bounceReason}
                  </dd>
                </div>
              )}
            </dl>

            <Separator />

            <section className="px-4 pb-4">
              <h3 className="mb-4 text-sm font-semibold">Event timeline</h3>
              <ol className="space-y-4">
                {message.events.map((event, index) => (
                  <li key={`${event.status}-${index}`} className="flex gap-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <CircleDot className="size-4" />
                    </span>
                    <div>
                      <p className="text-sm font-medium">{event.status}</p>
                      <p className="text-xs text-muted-foreground">{event.time}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
