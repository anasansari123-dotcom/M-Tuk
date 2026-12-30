import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ButtonLink, Heading, wrap } from "@/components/site/blocks";
import { Reveal } from "@/components/site/reveal";
import { pageMetadata } from "@/lib/seo";
import { brand, companyAbout, members, story, team } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "About Us",
  description: `${companyAbout.name}: ${companyAbout.tagline} The team behind ${brand.name}, building smart local mobility for Tier-2 and Tier-3 cities in India.`,
  path: "/about",
  keywords: ["about MTUK", "M-TUK Innovations startup", "local mobility startup India"],
});

const people = [
  ...team.map((person) => ({ slug: person.slug, name: person.name, role: person.title, photo: person.photo })),
  ...members,
];

export default function AboutPage() {
  return (
    <main className="bg-white">
      <section className={cn(wrap, "grid gap-10 py-12 sm:py-20 lg:grid-cols-[1.35fr_1fr] lg:gap-16")}>
        <h1 className="text-4xl leading-[1.08] font-extrabold tracking-[-0.03em] text-balance text-navy sm:text-5xl xl:text-6xl">{story.intro}</h1>
        <div className="space-y-5 text-lg leading-8 text-slate-ink lg:pt-2">
          {story.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>

      <div className="relative h-64 sm:h-96 lg:h-[30rem]">
        <Image src={brand.heroImage} alt="MTUK e-rickshaws in red, blue and green" fill loading="eager" sizes="100vw" className="object-cover object-[75%_62%]" />
      </div>

      <section className="bg-navy py-16 text-white sm:py-24">
        <div className={wrap}>
          <Heading dark title={companyAbout.name} body={companyAbout.summary} className="max-w-3xl" />
          <dl className="mt-12 grid gap-10 border-t border-white/20 pt-10 md:grid-cols-3">
            <div>
              <dt className="text-xl font-bold">Mission</dt>
              <dd className="mt-3 leading-8 text-white/80">{companyAbout.mission}</dd>
            </div>
            <div>
              <dt className="text-xl font-bold">Vision</dt>
              <dd className="mt-3 leading-8 text-white/80">{companyAbout.vision}</dd>
            </div>
            <div>
              <dt className="text-xl font-bold">What we work on</dt>
              <dd className="mt-3">
                <ul className="space-y-1.5 leading-7 text-white/80">
                  {companyAbout.coreFocus.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className={cn(wrap, "py-16 sm:py-24")}>
        <Heading title="The people behind MTUK" />
        <ul className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-6">
          {people.map((person, index) => (
            <li key={person.slug}>
              <Reveal delay={index * 0.06}>
                <Link href={`/team#${person.slug}`} className="group block">
                  <span className="block overflow-hidden rounded-2xl bg-mist">
                    <Image
                      src={person.photo}
                      alt={`Portrait of ${person.name}`}
                      width={480}
                      height={560}
                      sizes="(min-width: 1024px) 190px, 45vw"
                      className="aspect-[6/7] w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </span>
                  <span className="mt-4 block text-lg font-bold text-navy group-hover:underline">{person.name}</span>
                  <span className="mt-0.5 block text-slate-ink">{person.role}</span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
        <div className="mt-14 flex flex-wrap gap-3 border-t border-line pt-10">
          <ButtonLink href="/partner">Become a partner</ButtonLink>
          <ButtonLink href="/contact" look="outline">
            Contact us
          </ButtonLink>
        </div>
      </section>
    </main>
  );
}
