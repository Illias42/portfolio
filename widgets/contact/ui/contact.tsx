import Image from "next/image";

import { profile } from "@/entities/profile";
import { sections } from "@/shared/config";
import { ArrowIcon } from "@/shared/ui/arrow-icon";
import { RevealGroup, RevealItem, RevealLine, RevealRule } from "@/shared/ui/reveal";
import { SectionHeader } from "@/shared/ui/section-header";

import { contactLinks } from "../model/links";

import styles from "./contact.module.css";

export function Contact() {
  const { id, label } = sections.contact;
  return (
    <section id={id} className={styles.block} aria-labelledby="contact-title">
      <div className={styles.wall} aria-hidden="true">
        <Image
          src="/images/contact-palms.webp"
          alt=""
          fill
          sizes="100vw"
          className={styles.photo}
        />
      </div>

      <div className={styles.section}>
        <SectionHeader label={label} />

        <div className={styles.layout}>
          <div className={styles.intro}>
            <RevealGroup>
              <RevealItem>
                <p className={styles.eyebrow}>
                  Open to senior backend roles in Berlin and to relocation · No visa sponsorship
                  needed
                </p>
              </RevealItem>
              <h2 id="contact-title" className={styles.statement}>
                <span className={styles.mask}>
                  <RevealLine className={styles.line}>Let’s talk.</RevealLine>
                </span>
              </h2>
              <RevealItem>
                <p className={styles.languages}>{profile.languages.join(" · ")}</p>
              </RevealItem>
            </RevealGroup>
          </div>

          <RevealGroup className={styles.links}>
            <ul className={styles.list}>
              {contactLinks.map((link) => (
                <li key={link.id} className={styles.row}>
                  <a
                    className={styles.link}
                    href={link.href}
                    {...(link.external && { target: "_blank", rel: "noopener noreferrer" })}
                    {...(link.download && { download: "" })}
                  >
                    <RevealItem className={styles.linkInner}>
                      <span className={styles.linkLabel}>{link.label}</span>
                      <span className={styles.srOnly}>, {link.destination}</span>
                      <ArrowIcon
                        direction={link.download ? "down" : "up-right"}
                        className={styles.arrow}
                      />
                    </RevealItem>
                    <RevealRule className={styles.rule} />
                    <span className={styles.ruleActive} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </RevealGroup>
        </div>
      </div>
    </section>
  );
}
