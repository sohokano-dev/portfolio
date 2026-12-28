import { workDetailGridClassName } from "@/components/work/layout";

export const workMarkdownStyles = {
  root: `${workDetailGridClassName} work-mdx text-white`,
  h1: "[&_h1]:mb-4 [&_h1]:text-heading-xl md:[&_h1]:text-heading-xl-pc [&_h1]:font-normal [&_h1]:text-white",
  h2: "[&_h2]:mb-12 [&_h2]:mt-[120px] [&_[data-section-label]+h2]:mt-0 [&_h2]:text-heading-lg md:[&_h2]:text-heading-lg-pc [&_h2]:font-normal [&_h2]:text-white",
  h3: "[&_h3]:mb-2 [&_h3]:mt-5 [&_h2+h3]:mt-0 [&_h3]:text-body [&_h3]:font-normal [&_h3]:text-text-70",
  body: "[&_p]:mb-5 [&_p]:text-body [&_p]:text-white",
  subtitle: "[&_h1+p]:text-heading-md md:[&_h1+p]:text-heading-md-pc [&_h1+p]:font-normal",
  caption: "[&_figcaption]:mt-2 [&_figcaption]:text-caption [&_figcaption]:text-left [&_figcaption]:text-white",
  list: "[&_ul]:mb-5 [&_ul]:list-none [&_ul]:pl-0 [&_ul]:text-body [&_ul]:leading-[1.6] [&_ul]:text-white [&_ul_ul]:mb-0 [&_ul_ul]:mt-[0.5em] [&_ul_li]:relative [&_ul_li]:pl-5 [&_ul_li::before]:absolute [&_ul_li::before]:left-0.5 [&_ul_li::before]:top-0 [&_ul_li::before]:content-['•'] [&_li+li]:mt-[0.5em]",
  numList: "[&_ol]:mb-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:text-body [&_ol]:leading-[1.6] [&_ol]:text-white [&_ol_li]:pl-0",
  table: "[&_table]:mb-12 [&_table]:w-full [&_table]:border-collapse [&_table]:border-t [&_table]:border-white/25 [&_table]:text-left [&_table]:text-body-sm [&_table]:text-white [&_th]:border-b [&_th]:border-white/25 [&_th]:px-3 [&_th]:py-2 [&_th:first-child]:pl-0 [&_th:last-child]:pr-0 [&_th]:align-top [&_th]:text-body [&_th]:leading-[1.6] [&_th]:font-normal [&_th]:text-text-70 [&_td]:border-b [&_td]:border-white/25 [&_td]:px-3 [&_td]:py-3 [&_td:first-child]:pl-0 [&_td:last-child]:pr-0 [&_td]:align-top [&_td:first-child]:text-body [&_td:first-child]:leading-[1.6] [&_td:first-child]:font-normal [&_td:first-child]:text-text-70 [&_td_div]:flex [&_td_div]:items-center [&_td_div]:gap-3 [&_td_img]:h-6 [&_td_img]:w-6 [&_td_img]:max-w-none [&_td_img]:object-contain [&_td_strong]:font-bold [&_td_ul]:mb-0 [&_td_ul]:list-none [&_td_ul]:pl-0 [&_td_ul]:text-body-sm [&_td_ul_li]:relative [&_td_ul_li]:pl-5 [&_td_ul_li::before]:absolute [&_td_ul_li::before]:left-0.5 [&_td_ul_li::before]:top-0 [&_td_ul_li::before]:content-['•'] [&_td_ol]:mb-0 [&_td_ol]:pl-5 [&_td_ol]:text-body-sm [&_td_ol_li]:pl-0",
  weightOverrides: "[&_.font-medium]:font-normal [&_.font-semibold]:font-bold",
  link: "[&_a]:text-white [&_a]:underline [&_a]:underline-offset-4",
} as const;

export const workMarkdownClassName = Object.values(workMarkdownStyles).join(" ");

export const workMarkdownCaptionClassName = "mt-2 text-left text-white";
export const workMarkdownFullCaptionClassName = "mt-2 px-5 text-left text-white md:px-4";
