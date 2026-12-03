import { MessageCircle } from "lucide-react";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { ArrowLink } from "@/components/ui/arrow-link";
import { helpCopy, type HelpCopy } from "@/content/pages";
import { publicEnv } from "@/lib/env";
import { whatsAppLink } from "@/lib/whatsapp";

/**
 * /help (designed, not in Figma). Every line is a fact already in the design copy — joining steps, the club rules,
 * the leader-and-sweep promise — gathered under the footer's four anchors. The copy is editable in the page editor.
 * Copy values are strings on the site and inline-edit nodes in the editor, so they're only ever rendered.
 */

const rowClass = "grid scroll-mt-6 gap-6 border-t border-border py-10 md:py-12 lg:grid-cols-[18.75rem_minmax(0,1fr)] lg:gap-16";

const number = (value: number) => String(value).padStart(2, "0");

export function HelpSections({ copy = helpCopy }: { copy?: HelpCopy }) {
  const contactHref = whatsAppLink(publicEnv.NEXT_PUBLIC_WHATSAPP_NUMBER, "Hi Outlanders! I have a question:");

  return (
    <Container className="flex flex-col pbe-20 md:pbe-28 xl:pbe-34">
      {copy.topics.map((topic, index) => (
        <section key={index} id={topic.anchor || undefined} aria-labelledby={`help-topic-${index}`} className={rowClass}>
          <div className="flex flex-col gap-2">
            <span className="text-overline-sm text-primary">{number(index + 1)}</span>
            {topic.title ? (
              <h2 id={`help-topic-${index}`} className="text-title-md">
                {topic.title}
              </h2>
            ) : null}
          </div>
          <div className="flex max-w-2xl flex-col gap-5">
            {topic.lines.length > 0 ? (
            <ul className="flex flex-col gap-3">
              {topic.lines.map((line, lineIndex) => (
                <li key={lineIndex} className="flex gap-4 text-body-md">
                  <span aria-hidden="true" className="text-primary">
                    —
                  </span>
                  {line.text}
                </li>
              ))}
            </ul>
            ) : null}
            {topic.links.length > 0 ? (
              <div className="flex flex-wrap gap-x-8">
                {topic.links.filter((link) => link.label).map((link, linkIndex) => (
                  <ArrowLink key={linkIndex} href={link.href}>
                    {link.label}
                  </ArrowLink>
                ))}
              </div>
            ) : null}
          </div>
        </section>
      ))}

      <section id="contact" aria-labelledby="contact-title" className={rowClass}>
        <div className="flex flex-col gap-2">
          <span className="text-overline-sm text-primary">{number(copy.topics.length + 1)}</span>
          {copy.contactTitle ? (
            <h2 id="contact-title" className="text-title-md">
              {copy.contactTitle}
            </h2>
          ) : null}
        </div>
        <div className="flex max-w-2xl flex-col items-start gap-5">
          {copy.contactText ? <p className="text-body-md">{copy.contactText}</p> : null}
          {contactHref && copy.contactButton ? (
            <Button asChild variant="dark">
              <a href={contactHref} target="_blank" rel="noopener noreferrer">
                <MessageCircle aria-hidden="true" className="size-4" />
                {copy.contactButton}
                <span className="sr-only">(opens WhatsApp in a new tab)</span>
              </a>
            </Button>
          ) : null}
        </div>
      </section>
    </Container>
  );
}
