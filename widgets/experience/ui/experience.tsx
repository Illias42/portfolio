import { roles } from "@/entities/profile";
import { sections, siteConfig } from "@/shared/config";
import { RevealGroup, RevealItem, RevealRule } from "@/shared/ui/reveal";
import { SectionHeader } from "@/shared/ui/section-header";
import { TextLink } from "@/shared/ui/text-link";

import { RevealMarker } from "./reveal";
import { SeaCanvas } from "./sea-canvas";

import styles from "./experience.module.css";

export function Experience() {
  const { id, label } = sections.experience;
  return (
    <section id={id} className={styles.block} aria-labelledby="experience-title">
      <SeaCanvas className={styles.sea} />
      <div className={styles.section}>
        <SectionHeader label={label} />
        <RevealGroup className={styles.intro}>
          <RevealItem>
            <h2 id="experience-title" className={styles.statement}>
              <span className={styles.line}>5+ years owning backend</span>{" "}
              <span className={styles.line}>systems, design to production.</span>
            </h2>
          </RevealItem>
        </RevealGroup>

        <RevealGroup className={styles.timeline}>
          <RevealRule className={styles.rule} axis="y" />
          <ol className={styles.roles}>
            {roles.map((role) => (
              <li key={role.id} className={styles.role}>
                <RevealItem className={styles.period}>
                  <time dateTime={role.period.start}>{role.period.label}</time>
                </RevealItem>
                <RevealMarker className={role.current ? styles.markerCurrent : styles.markerPast} />
                <RevealItem className={styles.body}>
                  <h3 className={styles.company}>{role.company}</h3>
                  <p className={styles.title}>
                    {role.title}
                    {role.current && <span className={styles.srOnly}> (current)</span>}
                  </p>
                  {role.promotion && <p className={styles.promotion}>{role.promotion}</p>}
                  <ul className={styles.highlights}>
                    {role.highlights.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  {role.openSource && (
                    <div className={styles.openSource}>
                      <p className={styles.openSourceLabel}>Open source</p>
                      <p className={styles.openSourceText}>{role.openSource.summary}</p>
                      <TextLink
                        className={styles.openSourceLink}
                        href={role.openSource.href}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {role.openSource.project}
                      </TextLink>
                    </div>
                  )}
                  <p className={styles.domains}>{role.domains.join(", ")}</p>
                </RevealItem>
              </li>
            ))}
          </ol>
        </RevealGroup>

        <RevealGroup className={styles.footer}>
          <RevealItem>
            <TextLink className={styles.cv} href={siteConfig.cv} download arrow="down">
              Download CV <span className={styles.cvMeta}>PDF</span>
            </TextLink>
          </RevealItem>
        </RevealGroup>
      </div>
    </section>
  );
}
