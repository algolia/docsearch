import { PrimaryButton } from '@site/src/components/ui/button';
import { track } from '@site/src/lib/segment';
import { Check, Copy, OpenNewWindow } from 'iconoir-react';
import React, { useEffect, useRef, useState } from 'react';

const RESET_DELAY_MS = 2000;

const STATUS_MESSAGES = {
  idle: '',
  copied: 'Instructions copied to clipboard.',
  failed: "Couldn't copy. Open the instructions and copy them from there.",
};

const ICON_LAYER =
  '[grid-area:1/1] transition-[opacity,filter,scale] duration-300 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:scale-100 motion-reduce:blur-[0px]';
const ICON_SHOWN = 'scale-100 opacity-100 blur-[0px]';
const ICON_HIDDEN = 'scale-[0.25] opacity-0 blur-[4px]';

export default function CopyAgentPrompt({ prompt, href, children }) {
  const [status, setStatus] = useState('idle');
  const resetTimer = useRef(undefined);

  useEffect(() => () => window.clearTimeout(resetTimer.current), []);

  const copy = async () => {
    window.clearTimeout(resetTimer.current);
    try {
      await navigator.clipboard.writeText(prompt);
      setStatus('copied');
      track('Agent Instructions Copied', { href });
      resetTimer.current = window.setTimeout(
        () => setStatus('idle'),
        RESET_DELAY_MS
      );
    } catch {
      setStatus('failed');
    }
  };

  const copied = status === 'copied';

  return (
    <div className="my-6 flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-5">
      <div className="flex flex-col gap-1">
        <p className="m-0! text-base font-semibold text-[var(--text)]">
          Set this up with a coding agent
        </p>
        <div className="text-sm leading-relaxed text-[var(--text-secondary)] [&>p]:m-0!">
          {children}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <PrimaryButton onClick={copy} className="pl-3.5">
          <span className="grid place-items-center" aria-hidden="true">
            <span className={`${ICON_LAYER} ${copied ? ICON_HIDDEN : ICON_SHOWN}`}>
              <Copy width={16} height={16} strokeWidth={3} />
            </span>
            <span className={`${ICON_LAYER} ${copied ? ICON_SHOWN : ICON_HIDDEN}`}>
              <Check width={16} height={16} strokeWidth={3} />
            </span>
          </span>
          <span className="grid justify-items-start">
            <span className={`[grid-area:1/1] ${copied ? 'invisible' : ''}`}>
              Copy for agent
            </span>
            <span className={`[grid-area:1/1] ${copied ? '' : 'invisible'}`}>
              Copied
            </span>
          </span>
        </PrimaryButton>
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-sm font-medium"
        >
          View instructions
          <OpenNewWindow width={14} height={14} strokeWidth={2.25} aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
      <output
        className={
          status === 'failed'
            ? 'text-sm text-[var(--danger)]'
            : 'sr-only'
        }
      >
        {STATUS_MESSAGES[status]}
      </output>
    </div>
  );
}
