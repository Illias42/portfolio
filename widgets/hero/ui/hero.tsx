import Image from "next/image";
import Link from "next/link";

import { sectionOrder, siteConfig } from "@/shared/config";
import { ArrowIcon } from "@/shared/ui/arrow-icon";
import { TextLink } from "@/shared/ui/text-link";

import styles from "./hero.module.css";

export function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <a className={styles.skip} href="#hero-title">
        Skip to content
      </a>
      <div className={styles.atmosphere} aria-hidden="true" />
      <div className={styles.portrait}>
        <Image
          src="/images/illia-coastal-hero-lossless.webp"
          alt="Portrait of Illia Kryvoshchenkov overlooking the Mediterranean at sunset"
          fill
          sizes="(max-width: 760px) max(112vw, 1740px), max(100vw, 200svh, 1480px)"
          quality={95}
          preload
          className={styles.photo}
        />
      </div>
      <div className={styles.scrim} aria-hidden="true" />
      <header className={styles.header}>
        <Link className={styles.wordmark} href="/" aria-label="Illia Kryvoshchenkov home">
          Illia Kryvoshchenkov
        </Link>
        <nav className={styles.nav} aria-label="Main navigation">
          {sectionOrder.map((section) => (
            <a key={section.id} href={`#${section.id}`}>
              {section.nav}
            </a>
          ))}
        </nav>
      </header>
      <div className={styles.intro}>
        <p className={styles.eyebrow}>
          Senior Backend Engineer · Node.js &amp; TypeScript · 5+ years
        </p>
        <h1 id="hero-title">
          Building the engine
          <br />
          behind the
          <br />
          experience.
        </h1>
        <p className={styles.description}>
          Node.js microservices, provider integrations and real-time systems, from CI/CD pipeline to
          production monitoring. Including a telecom platform for ~1M users.
        </p>
        <div className={styles.actions}>
          <a className={styles.primary} href={siteConfig.email}>
            Get in touch
            <ArrowIcon direction="up-right" className={styles.primaryArrow} />
          </a>
          <TextLink href={siteConfig.cv} download arrow="down">
            Download CV
          </TextLink>
        </div>
        <p className={styles.meta}>
          Now at Kevych Solutions · Berlin · Full right to work in Germany · Open to relocation
        </p>
      </div>
    </section>
  );
}
