import type { Metadata } from "next";

export const site = new URL("https://abdelaziz-mseddi.github.io/");

export function pageMetadata(
  path: string, title: string, description: string, illustration: string,
): Metadata {
  const image = { url: new URL(`share/${illustration}.jpg`, site), width: 1200, height: 630, alt: title };
  return {
    title, description,
    alternates: { canonical: path },
    openGraph: {
      title, description, type: "website", siteName: "AbdelAziz Mseddi",
      url: new URL(path, site), images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
