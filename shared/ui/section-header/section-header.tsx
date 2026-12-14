import { cn } from "@/shared/lib";

import styles from "./section-header.module.css";

interface SectionHeaderProps {
  label: string;
  className?: string;
}

export function SectionHeader({ label, className }: SectionHeaderProps) {
  return (
    <div className={cn(styles.header, className)}>
      <p className={styles.label}>{label}</p>
    </div>
  );
}
