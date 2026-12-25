"use client";

import { getSystem } from "@/core/systems-registry";
import type { SystemSheetProps } from "@/core/systems-registry/types";

interface SheetViewRouterProps extends SystemSheetProps {
  systemId?: string | null;
}

export function SheetViewRouter({ systemId, ...props }: SheetViewRouterProps) {
  const SheetView = getSystem(systemId).components.SheetView;
  return <SheetView {...props} />;
}
