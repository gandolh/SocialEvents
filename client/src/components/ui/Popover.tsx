import { Popover as BasePopover } from "@base-ui/react/popover";
import type { ReactElement, ReactNode } from "react";
import { cn } from "../../lib/cn.js";
import { panel } from "./looks.js";

interface PopoverProps {
  trigger: ReactElement;
  title: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Popover({ trigger, title, children, className }: PopoverProps) {
  return (
    <BasePopover.Root>
      <BasePopover.Trigger render={trigger} />
      <BasePopover.Portal>
        <BasePopover.Positioner align="end" sideOffset={8} collisionPadding={8} className="z-popup">
          <BasePopover.Popup className={cn(panel, "max-w-(--available-width)", className)}>
            <BasePopover.Title className="rounded-t-lg border-b border-outline-variant bg-surface-container-high px-4 py-3 text-body font-semibold">
              {title}
            </BasePopover.Title>
            {children}
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}
