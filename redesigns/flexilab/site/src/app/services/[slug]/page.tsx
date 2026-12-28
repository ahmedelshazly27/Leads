import "@/components/sites/flexilab/flexilab.css";
import "@/components/sites/flexilab/pages/services.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CtaSection, SiteShell } from "@/components/sites/flexilab/chrome";
import { services } from "@/components/sites/flexilab/content";
import { infraPage } from "@/components/sites/flexilab/pages/service-content";
import { ServiceA, ServiceB, ServiceC } from "@/components/sites/flexilab/pages/services";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = services.find((s) => s.slug === slug);
  if (!service) return {};
  return { title: `${service.name} | Afterwave`, description: service.short };
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const service = services.find((s) => s.slug === slug);
  if (!service) notFound();
  const Layout = { a: ServiceA, b: ServiceB, c: ServiceC }[service.layout];
  return (
    <SiteShell>
      <main className="fxs">
        <Layout service={service} />
      </main>
      <CtaSection {...(service.layout === "c" ? infraPage.cta : {})} />
    </SiteShell>
  );
}
