import type { ReactNode } from "react";
import { workTextColumnClassName } from "@/components/work/layout";

type SectionLabelProps = {
  children: ReactNode;
};

export function SectionLabel({ children }: SectionLabelProps) {
  return (
    <div
      data-section-label="true"
      className={`${workTextColumnClassName} mb-2 mt-[120px] text-heading-md text-text-70`}
    >
      {children}
    </div>
  );
}
