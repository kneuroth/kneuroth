import { useState, type FormEvent } from 'react';
import { GlassButton } from '@/components/ui/glass-button';
import { GlassPanel } from '@/components/ui/glass-panel';
import { Header } from '@/header';
import { SweepLink } from '@/components/ui/sweep-link';
import { CONTACT_ENDPOINT, mailto } from '@/lib/links';
import { asset } from '@/lib/router';
import './contact.css';

type Status =
  | { state: 'idle' }
  | { state: 'sending' }
  | { state: 'sent' }
  | { state: 'failed'; reason: string; fallback: string };

const SUBJECT = 'A message from kneuroth.github.io';

/** FormSubmit can hang rather than fail; past this, fall back to email. */
const TIMEOUT_MS = 15_000;

/**
 * The contact form, where the about page was. A static site has nothing to
 * send mail with, so it posts to FormSubmit (`CONTACT_ENDPOINT`), which emails
 * the message on with the sender's address as the reply-to. `_honey` is
 * FormSubmit's honeypot: hidden from people, filled by bots, and a filled one
 * is dropped.
 *
 * FormSubmit isn't reliable, so if it fails (or takes too long) the form falls
 * back to the sender's own mail app: it opens a mailto with the message filled
 * in, and keeps a link to it in the status line in case nothing opened. The
 * form keeps what they wrote either way.
 *
 * Above it, a panel with Kelly's own introduction, in her words.
 */
export function Contact() {
  const [status, setStatus] = useState<Status>({ state: 'idle' });

  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<
      string,
      string
    >;
    setStatus({ state: 'sending' });
    try {
      const res = await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          ...data,
          _subject: SUBJECT,
          _template: 'table',
          _captcha: 'false',
        }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        success?: string | boolean;
        message?: string;
      };
      if (!res.ok || String(body.success) !== 'true')
        throw new Error(body.message || `HTTP ${res.status}`);
      form.reset();
      setStatus({ state: 'sent' });
    } catch (err) {
      const reason =
        err instanceof DOMException && err.name === 'TimeoutError'
          ? 'the form service timed out'
          : err instanceof Error
            ? err.message
            : String(err);
      const fallback = mailto({
        subject: SUBJECT,
        body: `${data['message'] ?? ''}\n\n— ${data['name'] ?? ''} (${data['email'] ?? ''})`,
      });
      setStatus({ state: 'failed', reason, fallback });
      // A bot that filled the honeypot gets no mail app.
      if (!data['_honey']) window.location.href = fallback;
    }
  };

  const sending = status.state === 'sending';

  return (
    <>
      <Header />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-5 pb-16">
        {/* Kelly's words, as she wrote them, with her photo beside them (above
            them on phones). */}
        <GlassPanel className="flex flex-col items-center gap-6 p-6 sm:flex-row sm:p-8">
          <img
            src={asset('kelly.jpg')}
            alt="Cute pic of Kelly"
            width={853}
            height={853}
            className="aspect-square w-full max-w-72 shrink-0 rounded-2xl object-cover ring-1 ring-white/25 sm:w-56 md:w-72"
          />
          <p className="text-lg leading-relaxed text-white">
            I'm an interdisciplinary designer and engineer currently attending
            OCAD University as a master's student. I specialize in software,
            design strategy, and artistic direction. I'm a people person and
            always open to new connections, please reach out for any reason!
          </p>
        </GlassPanel>
        <GlassPanel className="p-6 sm:p-8">
          <form className="flex flex-col gap-5" onSubmit={send}>
            <label className="contact-label">
              Name
              <input
                className="contact-field"
                name="name"
                autoComplete="name"
                required
              />
            </label>
            <label className="contact-label">
              Email
              <input
                className="contact-field"
                type="email"
                name="email"
                autoComplete="email"
                required
              />
            </label>
            <label className="contact-label">
              Message
              <textarea
                className="contact-field min-h-40 resize-y"
                name="message"
                required
              />
            </label>
            {/* The honeypot: off-screen and out of the tab order. */}
            <input
              className="contact-honey"
              type="text"
              name="_honey"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
            />
            <div className="flex flex-wrap items-center justify-end gap-4">
              <p role="status" className="mr-auto text-sm text-white/80">
                {status.state === 'sent' && 'Sent.'}
                {status.state === 'failed' && (
                  <>
                    Couldn't send ({status.reason}).{' '}
                    <SweepLink href={status.fallback}>
                      Send it by email instead
                    </SweepLink>
                  </>
                )}
              </p>
              <GlassButton type="submit" disabled={sending}>
                {sending ? 'Sending…' : 'Send'}
              </GlassButton>
            </div>
          </form>
        </GlassPanel>
      </main>
    </>
  );
}
