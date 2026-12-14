import React, { useState } from 'react';
import { Check, Copy, Github, Linkedin, Mail, Send } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { PERMANENT_GITHUB_URL, PERMANENT_GITHUB_USERNAME } from '../data/defaultPortfolio';

interface FormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export const ContactSection: React.FC = () => {
  const { data, navigate } = usePortfolio();
  const { profile } = data;
  const githubHref =
    profile.githubUrl && profile.githubUrl !== 'https://github.com'
      ? profile.githubUrl
      : PERMANENT_GITHUB_URL;
  const githubHandle = profile.githubUsername?.trim() || PERMANENT_GITHUB_USERNAME;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (name.trim().length < 2) next.name = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (subject.trim().length < 3) next.subject = 'Please provide a brief subject.';
    if (message.trim().length < 15) {
      next.message = 'Please enter a message (at least 15 characters).';
    }
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitState(null);
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          organization: organization.trim(),
          subject: subject.trim(),
          message: message.trim(),
        }),
      });

      const payload = await response.json();
      if (!response.ok || !payload.ok) {
        if (payload.errors) {
          setErrors(payload.errors);
        }
        setSubmitState({
          type: 'error',
          text: 'Please review the highlighted fields and try again.',
        });
        return;
      }

      setSubmitState({
        type: 'success',
        text: `Inquiry validated and recorded (Reference ${payload.id}). You can also send directly via your email client below.`,
      });
      setName('');
      setEmail('');
      setOrganization('');
      setSubject('');
      setMessage('');
      setErrors({});
    } catch {
      setSubmitState({
        type: 'error',
        text: 'Unable to reach the submission endpoint right now. Please use the direct email link alongside this form.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const mailtoHref = `mailto:${encodeURIComponent(profile.email)}?subject=${encodeURIComponent(
    subject || 'Portfolio Inquiry'
  )}&body=${encodeURIComponent(
    `Name: ${name}\nOrganization: ${organization}\n\n${message}`
  )}`;

  return (
    <section id="contact" className="py-16 lg:py-24 bg-white dark:bg-[#0A1322]">
      <div className="max-w-[1180px] mx-auto px-5 space-y-14">
        {/* Executive Navy Callout Banner (matching drimranjavaid.com's .callout) */}
        <div className="rounded-[18px] bg-[#0B1F3F] dark:bg-[#07101E] text-[#E9EEF6] p-8 sm:p-10 lg:px-12 border border-[#1E335A] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="eyebrow-bar text-[#D8B56F]">Work Together</div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Start a conversation
            </h2>
            <p className="text-sm sm:text-base text-[#A9B7CC]">
              {profile.contactPrompt}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-[10px] bg-white hover:bg-[#E9EEF6] text-[#0B1F3F] text-sm font-semibold transition-colors"
            >
              {profile.email}
            </a>
            <button
              type="button"
              onClick={() => navigate('#resume')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-[10px] border border-white/30 hover:bg-white/10 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Download CV
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="eyebrow-bar text-[#B0873A] dark:text-[#D4AD62] mb-3">
                Direct Channels
              </div>
              <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#0B1A30] dark:text-[#EEF3FA]">
                Contact &amp; Professional Profiles
              </h3>
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E] flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-[#5B687A] dark:text-[#96A3B6]">Direct Email</p>
                  <a
                    href={`mailto:${profile.email}`}
                    className="font-mono text-sm text-[#0B1A30] dark:text-[#EEF3FA] hover:text-[#173DA3] dark:hover:text-[#A9C0FF] truncate block mt-0.5"
                  >
                    {profile.email}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-[#C9D1DC] dark:border-[#2B3D5A] bg-white dark:bg-[#0A1322] text-xs font-semibold text-[#0B1A30] dark:text-[#EEF3FA] hover:border-[#1F4FD1] transition-colors shrink-0 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E] flex items-center justify-between gap-3 hover:border-[#C9D1DC] dark:hover:border-[#2B3D5A] transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-xs text-[#5B687A] dark:text-[#96A3B6]">LinkedIn</p>
                  <p className="text-sm font-medium text-[#0B1A30] dark:text-[#EEF3FA] truncate mt-0.5">
                    {profile.linkedinUrl}
                  </p>
                </div>
                <Linkedin className="w-4 h-4 text-[#173DA3] dark:text-[#A9C0FF] shrink-0" />
              </a>

              <a
                href={githubHref}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E] flex items-center justify-between gap-3 hover:border-[#C9D1DC] dark:hover:border-[#2B3D5A] transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-xs text-[#5B687A] dark:text-[#96A3B6]">GitHub</p>
                  <p className="text-sm font-medium text-[#0B1A30] dark:text-[#EEF3FA] truncate mt-0.5">
                    @{githubHandle} · {githubHref}
                  </p>
                </div>
                <Github className="w-4 h-4 text-[#173DA3] dark:text-[#A9C0FF] shrink-0" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="p-6 sm:p-8 rounded-[14px] border border-[#DFE4EB] dark:border-[#1F2E46] bg-[#F4F6F9] dark:bg-[#0F1B2E] space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-semibold text-[#0B1A30] dark:text-[#EEF3FA] mb-1.5"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Dr. / Mr. / Ms. Name"
                    className="w-full px-3.5 py-2.5 rounded-[10px] border border-[#C9D1DC] dark:border-[#2B3D5A] bg-white dark:bg-[#0A1322] text-sm text-[#0B1A30] dark:text-[#EEF3FA] focus:outline-none focus:border-[#1F4FD1]"
                  />
                  {errors.name && (
                    <p className="text-xs text-rose-500 mt-1">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold text-[#0B1A30] dark:text-[#EEF3FA] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@organization.com"
                    className="w-full px-3.5 py-2.5 rounded-[10px] border border-[#C9D1DC] dark:border-[#2B3D5A] bg-white dark:bg-[#0A1322] text-sm text-[#0B1A30] dark:text-[#EEF3FA] focus:outline-none focus:border-[#1F4FD1]"
                  />
                  {errors.email && (
                    <p className="text-xs text-rose-500 mt-1">{errors.email}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-org"
                    className="block text-xs font-semibold text-[#0B1A30] dark:text-[#EEF3FA] mb-1.5"
                  >
                    Organization / University (Optional)
                  </label>
                  <input
                    id="contact-org"
                    type="text"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="Company or Academic Dept."
                    className="w-full px-3.5 py-2.5 rounded-[10px] border border-[#C9D1DC] dark:border-[#2B3D5A] bg-white dark:bg-[#0A1322] text-sm text-[#0B1A30] dark:text-[#EEF3FA] focus:outline-none focus:border-[#1F4FD1]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-semibold text-[#0B1A30] dark:text-[#EEF3FA] mb-1.5"
                  >
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Internship, Collaboration, or Project"
                    className="w-full px-3.5 py-2.5 rounded-[10px] border border-[#C9D1DC] dark:border-[#2B3D5A] bg-white dark:bg-[#0A1322] text-sm text-[#0B1A30] dark:text-[#EEF3FA] focus:outline-none focus:border-[#1F4FD1]"
                  />
                  {errors.subject && (
                    <p className="text-xs text-rose-500 mt-1">{errors.subject}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold text-[#0B1A30] dark:text-[#EEF3FA] mb-1.5"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share details regarding opportunities, research, or questions about my projects..."
                  className="w-full px-3.5 py-2.5 rounded-[10px] border border-[#C9D1DC] dark:border-[#2B3D5A] bg-white dark:bg-[#0A1322] text-sm text-[#0B1A30] dark:text-[#EEF3FA] focus:outline-none focus:border-[#1F4FD1] resize-y"
                />
                {errors.message && (
                  <p className="text-xs text-rose-500 mt-1">{errors.message}</p>
                )}
              </div>

              {submitState && (
                <div
                  role="status"
                  className={`p-3.5 rounded-[10px] border text-xs leading-relaxed ${
                    submitState.type === 'success'
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {submitState.text}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-[10px] bg-[#1F4FD1] hover:bg-[#173DA3] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'Submitting...' : 'Send Message'}</span>
                </button>

                <a
                  href={mailtoHref}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#173DA3] dark:text-[#A9C0FF] hover:underline"
                >
                  <Mail className="w-4 h-4" />
                  <span>Open in Email Client Instead</span>
                </a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
