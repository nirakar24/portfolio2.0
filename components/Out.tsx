// A link that leaves the site. It opens in a new tab, so the portfolio stays open, and says so to screen readers.
export function Out({ label, children, ...rest }: { href: string; children: string; label?: string; className?: string }) {
  return <a {...rest} target="_blank" rel="noopener" aria-label={`${label ?? children} (opens in a new tab)`}>{children}</a>
}
