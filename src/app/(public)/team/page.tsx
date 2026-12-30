import type { Metadata } from "next";
import Image from "next/image";
import { Plus } from "lucide-react";
import { Heading, wrap } from "@/components/site/blocks";
import { company, members, team } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "Leadership",
  description: `Meet the leadership team of ${company}, the company behind MTUK Nagar Ride.`,
  path: "/team",
  keywords: ["MTUK founder", "M-TUK Innovations team", "Mukul Jain MTUK"],
});

function FullProfile({ name, paragraphs }: { name: string; paragraphs: string[] }) {
  if (!paragraphs.length) return null;
  return (
    <details className="faq-item group mt-5">
      <summary className="inline-flex cursor-pointer list-none items-center gap-2 font-semibold text-leaf-deep hover:underline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-marigold [&::-webkit-details-marker]:hidden">
        <Plus className="size-5 transition-transform duration-300 group-open:rotate-45" aria-hidden />
        More about {name}
      </summary>
      <div className="space-y-4 pt-4 leading-8 text-slate-ink">
        {paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </details>
  );
}

export default function TeamPage() {
  return (
    <main className="bg-white">
      <div className={cn(wrap, "py-12 sm:py-20")}>
        <h1 className="max-w-3xl text-4xl leading-[1.08] font-extrabold tracking-[-0.03em] text-balance text-navy sm:text-6xl">
          The people building MTUK
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-ink">
          {company} is led by people from startup incubation, teaching and software engineering.
        </p>

        <div className="mt-12 divide-y divide-line border-t border-line">
          {team.map((person, index) => (
            <article key={person.slug} id={person.slug} className="grid scroll-mt-20 gap-8 py-12 md:grid-cols-[17rem_1fr] md:gap-14">
              <Image
                src={person.photo}
                alt={`Portrait of ${person.name}`}
                width={336}
                height={420}
                sizes="272px"
                loading={index === 0 ? "eager" : "lazy"}
                className="aspect-[4/5] w-full max-w-[17rem] rounded-2xl bg-mist object-cover object-top"
              />
              <div className="max-w-2xl">
                <h2 className="text-3xl font-bold tracking-tight text-navy">{person.name}</h2>
                <p className="mt-1 text-lg font-semibold text-leaf-deep">{person.title}</p>
                <p className="mt-5 text-lg leading-8 text-slate-ink">{person.bio[0]}</p>
                {person.roles.length > 1 ? (
                  <ul className="mt-5 space-y-2 leading-7 text-slate-ink">
                    {person.roles.slice(1).map((role) => (
                      <li key={role.title}>
                        <span className="font-semibold text-navy">{role.title}</span>, {role.org.join(", ")}
                      </li>
                    ))}
                  </ul>
                ) : null}
                <FullProfile name={person.name} paragraphs={person.bio.slice(1)} />
              </div>
            </article>
          ))}
        </div>
      </div>

      <section id="core-team" className="scroll-mt-16 bg-mist py-16 sm:py-24">
        <div className={wrap}>
          <Heading title="Technical and social media" />
          <div className="mt-10 grid items-start gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((member) => (
              <article key={member.slug} id={member.slug} className="scroll-mt-24">
                <Image
                  src={member.photo}
                  alt={`Portrait of ${member.name}`}
                  width={480}
                  height={600}
                  sizes="(min-width: 1024px) 370px, (min-width: 640px) 45vw, 90vw"
                  className="aspect-[4/5] w-full rounded-2xl object-cover object-top"
                />
                <h3 className="mt-5 text-2xl font-bold tracking-tight text-navy">{member.name}</h3>
                <p className="mt-1 font-semibold text-leaf-deep">{member.role}</p>
                <FullProfile name={member.name} paragraphs={member.bio ?? []} />
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
