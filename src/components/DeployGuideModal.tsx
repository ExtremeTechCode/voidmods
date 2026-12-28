import { useEffect, useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import { normalizeCustomDomain } from '../utils/portfolioLogic';

interface DeployGuideModalProps {
  open: boolean;
  onClose: () => void;
}

const COMMANDS = `git init
git add .
git commit -m "Launch Voidstash portfolio"
git branch -M main
git remote add origin https://github.com/<your-username>/voidstash.git
git push -u origin main`;

const GITHUB_PAGES_IPS = [
  '185.199.108.153',
  '185.199.109.153',
  '185.199.110.153',
  '185.199.111.153',
];

export function DeployGuideModal({ open, onClose }: DeployGuideModalProps) {
  const [activeTab, setActiveTab] = useState<'pages' | 'domain'>('pages');
  const [copiedCommands, setCopiedCommands] = useState(false);
  const [domainInput, setDomainInput] = useState('voidstash.com');
  const [copiedDomain, setCopiedDomain] = useState(false);

  const normalizedDomain = normalizeCustomDomain(domainInput);

  useEffect(() => {
    if (!open) {
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const handleCopyCommands = async () => {
    try {
      await navigator.clipboard.writeText(COMMANDS);
      setCopiedCommands(true);
      window.setTimeout(() => setCopiedCommands(false), 2000);
    } catch {
      setCopiedCommands(false);
    }
  };

  const handleCopyDomain = async () => {
    if (!normalizedDomain) {
      return;
    }
    try {
      await navigator.clipboard.writeText(normalizedDomain);
      setCopiedDomain(true);
      window.setTimeout(() => setCopiedDomain(false), 2000);
    } catch {
      setCopiedDomain(false);
    }
  };

  const handleDownloadCname = () => {
    if (!normalizedDomain) {
      return;
    }
    const blob = new Blob([`${normalizedDomain}\n`], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'CNAME';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/60 p-4 sm:p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="deploy-guide-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E7] px-6 py-4">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="deploy-guide-title" className="text-base font-semibold text-[#111111]">
              GitHub Pages Setup
            </h2>
            <div className="flex items-center gap-1 rounded-lg bg-[#F4F4F5] p-1">
              <button
                type="button"
                onClick={() => setActiveTab('pages')}
                className={`rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'pages'
                    ? 'bg-white text-[#111111] shadow-xs'
                    : 'text-[#52525B] hover:text-[#111111]'
                }`}
              >
                Free Hosting
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('domain')}
                className={`rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'domain'
                    ? 'bg-white text-[#111111] shadow-xs'
                    : 'text-[#52525B] hover:text-[#111111]'
                }`}
              >
                Custom Domain
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close deploy guide"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[#111111] transition-colors hover:bg-[#F4F4F5]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-6 sm:px-8 space-y-6 text-sm leading-relaxed text-[#3F3F46]">
          {activeTab === 'pages' ? (
            <>
              <p>
                <strong>Voidstash</strong> is pre-configured for free hosting on GitHub Pages.
                Relative asset paths (<code className="font-mono text-xs text-[#111111]">base: &apos;./&apos;</code>),{' '}
                <code className="font-mono text-xs text-[#111111]">public/.nojekyll</code>, and an
                automated workflow at{' '}
                <code className="font-mono text-xs text-[#111111]">
                  .github/workflows/deploy.yml
                </code>{' '}
                are already included.
              </p>

              <ol className="space-y-4">
                <li className="border-t border-[#E4E4E7] pt-4">
                  <p className="font-semibold text-[#111111]">1. Push to a public GitHub repository</p>
                  <p className="mt-1">
                    Make sure the repository is named{' '}
                    <code className="font-mono text-xs text-[#111111]">voidstash</code> (or{' '}
                    <code className="font-mono text-xs text-[#111111]">&lt;username&gt;.github.io</code>)
                    and set to <strong>Public</strong> for free GitHub Pages hosting.
                  </p>
                  <div className="relative mt-3 overflow-hidden rounded-xl border border-[#E4E4E7] bg-[#FAFAFA]">
                    <button
                      type="button"
                      onClick={handleCopyCommands}
                      className="absolute right-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1 text-xs font-medium text-[#111111] transition-colors hover:bg-[#F4F4F5]"
                    >
                      {copiedCommands ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          Copy
                        </>
                      )}
                    </button>
                    <pre className="overflow-x-auto p-4 pr-24 font-mono text-xs leading-relaxed text-[#111111]">
                      <code>{COMMANDS}</code>
                    </pre>
                  </div>
                </li>

                <li className="border-t border-[#E4E4E7] pt-4">
                  <p className="font-semibold text-[#111111]">2. Enable GitHub Actions in repository Settings</p>
                  <p className="mt-1">
                    Inside your repository (next to <em>Code</em> and <em>Issues</em>), open{' '}
                    <strong>Settings → Pages</strong> and set{' '}
                    <strong>Build and deployment → Source</strong> to{' '}
                    <strong>GitHub Actions</strong>.
                  </p>
                </li>

                <li className="border-t border-[#E4E4E7] pt-4">
                  <p className="font-semibold text-[#111111]">3. Edit your permanent content</p>
                  <p className="mt-1">
                    Changes made inside the <strong>Customize portfolio</strong> editor save
                    to your browser. Export JSON to update{' '}
                    <code className="font-mono text-xs text-[#111111]">src/data/portfolioData.ts</code>{' '}
                    and push to rebuild automatically.
                  </p>
                </li>
              </ol>
            </>
          ) : (
            <div className="space-y-6">
              <p>
                If you own a custom domain for <strong>Voidstash</strong>, enter it below to
                generate the exact <code className="font-mono text-xs text-[#111111]">CNAME</code>{' '}
                file for <code className="font-mono text-xs text-[#111111]">public/CNAME</code> and
                copy the required DNS records. If you don&apos;t have one yet, skip this tab and
                use your free <code className="font-mono text-xs text-[#111111]">*.github.io/voidstash/</code> link.
              </p>

              <div>
                <label htmlFor="custom-domain-input" className="block text-xs font-medium text-[#3F3F46]">
                  Your custom domain
                </label>
                <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                  <input
                    id="custom-domain-input"
                    type="text"
                    value={domainInput}
                    onChange={(event) => setDomainInput(event.target.value)}
                    placeholder="voidstash.com"
                    className="h-10 flex-1 rounded-lg border border-[#D4D4D8] bg-white px-3.5 font-mono text-sm text-[#111111] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                  />
                  <button
                    type="button"
                    onClick={handleCopyDomain}
                    disabled={!normalizedDomain}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3.5 text-xs font-medium text-[#111111] whitespace-nowrap transition-colors hover:bg-[#F4F4F5] disabled:opacity-40"
                  >
                    {copiedDomain ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        Copy CNAME
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadCname}
                    disabled={!normalizedDomain}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#111111] px-4 text-xs font-medium text-white whitespace-nowrap transition-colors hover:bg-[#2563EB] disabled:opacity-40"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Download CNAME
                  </button>
                </div>
                {!normalizedDomain && domainInput.trim() && (
                  <p className="mt-1.5 text-xs text-[#B91C1C]">
                    Enter a valid domain name such as voidstash.com or portfolio.voidstash.com.
                  </p>
                )}
              </div>

              <div className="border-t border-[#E4E4E7] pt-5">
                <h3 className="text-sm font-semibold text-[#111111]">
                  DNS records to add at your domain registrar
                </h3>
                <div className="mt-3 overflow-hidden rounded-xl border border-[#E4E4E7]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#FAFAFA] text-[#52525B]">
                      <tr>
                        <th className="px-4 py-2.5 font-medium">Type</th>
                        <th className="px-4 py-2.5 font-medium">Host / Name</th>
                        <th className="px-4 py-2.5 font-medium">Value</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E4E7] font-mono tabular-nums text-[#111111]">
                      {GITHUB_PAGES_IPS.map((ip) => (
                        <tr key={ip}>
                          <td className="px-4 py-2">A</td>
                          <td className="px-4 py-2">@</td>
                          <td className="px-4 py-2">{ip}</td>
                        </tr>
                      ))}
                      <tr>
                        <td className="px-4 py-2">CNAME</td>
                        <td className="px-4 py-2">www</td>
                        <td className="px-4 py-2">&lt;your-username&gt;.github.io</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="border-t border-[#E4E4E7] pt-4 text-xs leading-relaxed text-[#52525B]">
                After adding DNS records, place the downloaded <strong className="text-[#111111]">CNAME</strong> file
                inside <code className="font-mono text-[#111111]">public/CNAME</code>, push to{' '}
                <code className="font-mono text-[#111111]">main</code>, and enter{' '}
                <strong className="text-[#111111]">{normalizedDomain ?? 'your domain'}</strong> under{' '}
                <strong>Settings → Pages → Custom domain</strong>, then enable <strong>Enforce HTTPS</strong>.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
