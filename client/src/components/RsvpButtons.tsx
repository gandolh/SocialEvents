import type { AttendeeStatus } from "@socialevents/shared";
import { useRsvp } from "../api/hooks.js";
import { cn } from "../lib/cn.js";
import { Button } from "./ui/index.js";

export function RsvpButtons({
  eventId,
  status,
  className,
}: {
  eventId: string;
  status: AttendeeStatus;
  className?: string;
}) {
  const rsvp = useRsvp();
  const answer = (next: "accepted" | "declined") => rsvp.mutate({ id: eventId, status: next });
  const phone = "max-md:h-12 max-md:flex-1 max-md:px-2";
  return (
    <div className={cn("flex shrink-0 gap-3 max-md:gap-2", className)}>
      <Button
        variant={status === "accepted" ? "secondary" : "primary"}
        aria-pressed={status === "accepted"}
        disabled={rsvp.isPending}
        className={cn(phone, status === "accepted" && "text-primary")}
        onClick={() => answer("accepted")}
      >
        {status === "accepted" ? "Attending ✓" : "Join"}
      </Button>
      <Button
        variant="secondary"
        aria-pressed={status === "declined"}
        disabled={rsvp.isPending}
        className={cn(phone, status === "declined" && "border-primary text-primary")}
        onClick={() => answer("declined")}
      >
        Can't make it
      </Button>
    </div>
  );
}
