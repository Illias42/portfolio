import { sections } from "@/shared/config";
import { RevealGroup, RevealItem } from "@/shared/ui/reveal";
import { SectionHeader } from "@/shared/ui/section-header";

import { WorkRail } from "./work-rail";

import styles from "./selected-work.module.css";

export function SelectedWork() {
  const { id, label } = sections.work;
  return (
    <div className={styles.block}>
      <section id={id} className={styles.section} aria-labelledby="selected-work-title">
        <SectionHeader label={label} />
        <RevealGroup className={styles.intro}>
          <RevealItem>
            <h2 id="selected-work-title" className={styles.statement}>
              <span className={styles.line}>Systems behind ~1M users,</span>{" "}
              <span className={styles.line}>live rides and connected devices.</span>
            </h2>
          </RevealItem>
        </RevealGroup>
        <WorkRail />
      </section>
    </div>
  );
}
