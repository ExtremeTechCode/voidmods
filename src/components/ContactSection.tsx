import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { buildMailtoHref, validateContactForm } from '../utils/portfolioLogic';
import type {
  ContactFormErrors,
  ContactFormInput,
  PortfolioProfile,
  SentMessageRecord,
} from '../types/portfolio';

interface ContactSectionProps {
  profile: PortfolioProfile;
  sentMessages: SentMessageRecord[];
  onRecordMessage: (record: SentMessageRecord) => void;
}

const INITIAL_FORM: ContactFormInput = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

export function ContactSection({
  profile,
  sentMessages,
  onRecordMessage,
}: ContactSectionProps) {
  const [form, setForm] = useState<ContactFormInput>(INITIAL_FORM);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [lastSubmitted, setLastSubmitted] = useState<{
    record: SentMessageRecord;
    mailtoHref: string;
  } | null>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const validation = validateContactForm(form);
    setErrors(validation.errors);
    if (!validation.isValid) {
      return;
    }
    const record: SentMessageRecord = {
      id: `msg-${Date.now()}`,
      name: form.name.trim(),
      email: form.email.trim(),
      subject: form.subject.trim(),
      message: form.message.trim(),
      sentAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };
    const mailtoHref = buildMailtoHref(profile.email, form);
    onRecordMessage(record);
    setLastSubmitted({ record, mailtoHref });
    setForm(INITIAL_FORM);
    setErrors({});
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="border-t border-[#E4E4E7] bg-white"
    >
      <div className="mx-auto max-w-[1200px] px-5 py-20 sm:px-8 sm:py-24">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-[#2563EB]">04. Contact</p>
            <h2
              id="contact-heading"
              className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-[#111111] text-balance"
            >
              Let&apos;s build something worthwhile together.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#52525B]">
              {profile.availability}. Send a note about a project, role, or
              collaboration and I&apos;ll respond as soon as I can.
            </p>

            <div className="mt-8 space-y-4 border-t border-[#E4E4E7] pt-6">
              <div>
                <p className="text-xs text-[#71717A]">Direct email</p>
                <div className="mt-1 flex flex-wrap items-center gap-3">
                  <a
                    href={`mailto:${profile.email}`}
                    className="font-mono text-sm text-[#111111] hover:text-[#2563EB] hover:underline underline-offset-4"
                  >
                    {profile.email}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-1 text-xs font-medium text-[#111111] whitespace-nowrap transition-colors hover:bg-[#ECEEF2]"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        Copy email
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div>
                <p className="text-xs text-[#71717A]">Location</p>
                <p className="mt-1 text-sm text-[#111111]">{profile.location}</p>
              </div>

              <div>
                <p className="text-xs text-[#71717A]">Elsewhere</p>
                <div className="mt-1.5 flex items-center gap-5 text-sm font-medium text-[#111111]">
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 hover:text-[#2563EB] hover:underline underline-offset-4"
                  >
                    GitHub
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 hover:text-[#2563EB] hover:underline underline-offset-4"
                  >
                    LinkedIn
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>

            {sentMessages.length > 0 && (
              <div className="mt-8 border-t border-[#E4E4E7] pt-6">
                <p className="text-xs font-medium text-[#52525B]">
                  Recent saved notes ({sentMessages.length})
                </p>
                <ul className="mt-3 space-y-2.5">
                  {sentMessages.slice(0, 3).map((item) => (
                    <li key={item.id} className="text-xs text-[#52525B]">
                      <span className="font-medium text-[#111111]">{item.subject}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{item.sentAt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#E4E4E7] bg-[#FAFAFA] p-6 sm:p-8">
              {lastSubmitted ? (
                <div className="space-y-5 py-4" role="status">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#2563EB]/10 text-[#2563EB]">
                    <Check className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-semibold tracking-tight text-[#111111]">
                      Message ready to send
                    </h3>
                    <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#52525B]">
                      Thanks, {lastSubmitted.record.name}. Because this portfolio
                      runs statically on GitHub Pages, your note was saved locally
                      and formatted for your email client.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <a
                      href={lastSubmitted.mailtoHref}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#111111] px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap transition-colors hover:bg-[#2563EB]"
                    >
                      Open in Email App
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setLastSubmitted(null)}
                      className="inline-flex min-h-[42px] items-center rounded-lg border border-[#E4E4E7] bg-white px-5 py-2.5 text-sm font-medium text-[#111111] whitespace-nowrap transition-colors hover:bg-[#F4F4F5]"
                    >
                      Write Another Message
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-medium text-[#3F3F46]"
                      >
                        Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={form.name}
                        onChange={(event) => setForm({ ...form, name: event.target.value })}
                        placeholder="Your name"
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'contact-name-error' : undefined}
                        className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#71717A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                      />
                      {errors.name && (
                        <p id="contact-name-error" className="mt-1.5 text-xs text-[#B91C1C]">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-medium text-[#3F3F46]"
                      >
                        Email
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={form.email}
                        onChange={(event) => setForm({ ...form, email: event.target.value })}
                        placeholder="you@example.com"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'contact-email-error' : undefined}
                        className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#71717A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                      />
                      {errors.email && (
                        <p id="contact-email-error" className="mt-1.5 text-xs text-[#B91C1C]">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-xs font-medium text-[#3F3F46]"
                    >
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      value={form.subject}
                      onChange={(event) => setForm({ ...form, subject: event.target.value })}
                      placeholder="Project inquiry, role, or collaboration"
                      aria-invalid={Boolean(errors.subject)}
                      aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                      className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#71717A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                    />
                    {errors.subject && (
                      <p id="contact-subject-error" className="mt-1.5 text-xs text-[#B91C1C]">
                        {errors.subject}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-medium text-[#3F3F46]"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      value={form.message}
                      onChange={(event) => setForm({ ...form, message: event.target.value })}
                      placeholder="Share a quick overview of what you're working on and timeline."
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'contact-message-error' : undefined}
                      className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#71717A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                    />
                    {errors.message && (
                      <p id="contact-message-error" className="mt-1.5 text-xs text-[#B91C1C]">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <button
                      type="submit"
                      className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#111111] px-6 py-2.5 text-sm font-medium text-white whitespace-nowrap transition-colors hover:bg-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                    >
                      Send Message
                    </button>
                    <p className="text-xs text-[#71717A]">
                      No backend required — works cleanly on GitHub Pages.
                    </p>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
