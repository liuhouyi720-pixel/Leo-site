'use client';

import { Suspense, useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { buildViewUrl } from './ViewToggle';

interface AgentModeShellProps {
  llmsMarkdown: string;
  children: React.ReactNode;
}

function AgentViewPanel({ llmsMarkdown }: { llmsMarkdown: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(llmsMarkdown);
      setCopied(true);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = llmsMarkdown;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
      } finally {
        document.body.removeChild(textarea);
      }
    }
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleBack = () => {
    router.push(buildViewUrl(pathname, searchParams, 'human'), { scroll: false });
  };

  return (
    <main className="agent-view" aria-label="Agent Markdown view">
      <div className="agent-container">
        <div className="agent-toolbar">
          <div className="agent-status">
            <span className="agent-badge">AGENT VIEW</span>
            <span>text/markdown · llms.txt</span>
          </div>
          <div className="agent-actions">
            <button type="button" className="agent-btn agent-btn-primary" onClick={handleCopy}>
              {copied ? 'Copied' : 'Copy Markdown'}
            </button>
            <button type="button" className="agent-btn" onClick={handleBack}>
              Back to Human View
            </button>
          </div>
        </div>

        <section className="agent-endpoints" aria-label="Machine-readable endpoints">
          <div className="agent-endpoint-row">
            <span className="agent-endpoint-label">Markdown Index</span>
            <a href="/llms.txt" target="_blank" rel="noreferrer">
              /llms.txt
            </a>
            <span className="agent-endpoint-type">text/markdown</span>
          </div>
          <div className="agent-endpoint-row">
            <span className="agent-endpoint-label">Full Dossier</span>
            <a href="/llms-full.txt" target="_blank" rel="noreferrer">
              /llms-full.txt
            </a>
            <span className="agent-endpoint-type">text/markdown</span>
          </div>
          <div className="agent-endpoint-row">
            <span className="agent-endpoint-label">Profile API</span>
            <a href="/api/agent/profile" target="_blank" rel="noreferrer">
              /api/agent/profile
            </a>
            <span className="agent-endpoint-type">application/json</span>
          </div>
          <div className="agent-endpoint-row">
            <span className="agent-endpoint-label">Projects API</span>
            <a href="/api/agent/projects" target="_blank" rel="noreferrer">
              /api/agent/projects
            </a>
            <span className="agent-endpoint-type">application/json</span>
          </div>
          <div className="agent-endpoint-row">
            <span className="agent-endpoint-label">Perspectives API</span>
            <a href="/api/agent/perspectives" target="_blank" rel="noreferrer">
              /api/agent/perspectives
            </a>
            <span className="agent-endpoint-type">application/json</span>
          </div>
          <div className="agent-endpoint-row">
            <span className="agent-endpoint-label">Negotiation</span>
            <code>curl -H &quot;Accept: text/markdown&quot; https://leo-site-web.vercel.app/</code>
            <span className="agent-endpoint-type">HTTP Accept / .md</span>
          </div>
        </section>

        <section className="agent-doc" aria-label="llms.txt content">
          <pre>
            <code>{llmsMarkdown}</code>
          </pre>
        </section>
      </div>
    </main>
  );
}

function AgentModeSwitch({ llmsMarkdown, children }: AgentModeShellProps) {
  const searchParams = useSearchParams();
  const isAgentView = searchParams.get('view') === 'agent';

  useEffect(() => {
    if (isAgentView) {
      document.body.dataset.view = 'agent';
    } else {
      delete document.body.dataset.view;
    }
    return () => {
      delete document.body.dataset.view;
    };
  }, [isAgentView]);

  if (isAgentView) {
    return <AgentViewPanel llmsMarkdown={llmsMarkdown} />;
  }

  return <>{children}</>;
}

export function AgentModeShell({ llmsMarkdown, children }: AgentModeShellProps) {
  return (
    <Suspense fallback={children}>
      <AgentModeSwitch llmsMarkdown={llmsMarkdown}>{children}</AgentModeSwitch>
    </Suspense>
  );
}
