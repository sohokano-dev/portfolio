import { readdirSync } from "node:fs";
import path from "node:path";
import Link from "next/link";
import type { ComponentType } from "react";
import { notFound } from "next/navigation";
import styles from "@/components/Work.module.css";
import { workMarkdownClassName } from "@/components/mdx/markdownStyles";
import { WorkDetailBackground } from "@/components/work/WorkDetailBackground";
import { getWorkProjectBySlug } from "@/components/work/workProjects";

type MdxModule = {
  default: ComponentType;
};

type WorkPageProps = {
  params: {
    slug: string;
  };
};

export function generateStaticParams() {
  const contentDirectory = path.join(process.cwd(), "content");
  const files = readdirSync(contentDirectory).filter(
    (file) => file.endsWith(".mdx") && !file.startsWith("_"),
  );

  return files.map((file) => ({
    slug: file.replace(/\.mdx$/, ""),
  }));
}

export default async function WorkPage({ params }: WorkPageProps) {
  let workModule: MdxModule;

  if (params.slug.startsWith("_")) {
    notFound();
  }

  try {
    workModule = await import(`@/content/${params.slug}.mdx`);
  } catch {
    notFound();
  }

  const { default: Content } = workModule;
  const project = getWorkProjectBySlug(params.slug);

  return (
    <div className={`${styles.root} relative min-h-screen overflow-x-clip text-text-100`}>
      <WorkDetailBackground project={project} />
      <Link
        aria-label="Back"
        className={`${styles.backLink} header-readable fixed left-5 top-[68px] z-[220] inline-flex items-center gap-2 leading-none md:top-14`}
        href="/"
      >
        <span
          aria-hidden="true"
          className={`${styles.backIcon} flex shrink-0 rounded-full bg-black/10 p-2 text-text-100`}
        >
          <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path d="M19 12H5m6-6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="text-body-sm">Back</span>
      </Link>
      <main className="relative z-[212] pb-12 pt-[120px] md:pb-16">
        <div className="px-5 md:px-10">
          <article className={`${styles.detailContent} ${workMarkdownClassName}`}>
            <Content />
          </article>
        </div>
      </main>
    </div>
  );
}
