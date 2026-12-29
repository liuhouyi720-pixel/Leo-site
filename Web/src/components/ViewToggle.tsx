'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

export function buildViewUrl(
  pathname: string,
  searchParams: { toString(): string },
  mode: 'human' | 'agent'
): string {
  const params = new URLSearchParams(searchParams.toString());
  if (mode === 'agent') {
    params.set('view', 'agent');
  } else {
    params.delete('view');
  }
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

export function ViewToggle() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isAgent = searchParams.get('view') === 'agent';

  const switchTo = (mode: 'human' | 'agent') => {
    if ((mode === 'agent') === isAgent) return;
    router.push(buildViewUrl(pathname, searchParams, mode), { scroll: false });
  };

  return (
    <div className="view-toggle" role="group" aria-label="View mode">
      <button
        type="button"
        aria-pressed={!isAgent}
        data-active={!isAgent ? '' : undefined}
        onClick={() => switchTo('human')}
      >
        Human
      </button>
      <button
        type="button"
        aria-pressed={isAgent}
        data-active={isAgent ? '' : undefined}
        onClick={() => switchTo('agent')}
      >
        Agent
      </button>
    </div>
  );
}

export function ViewToggleFallback() {
  return (
    <div className="view-toggle" role="group" aria-label="View mode">
      <button type="button" aria-pressed="true" data-active="">
        Human
      </button>
      <button type="button" aria-pressed="false">
        Agent
      </button>
    </div>
  );
}
