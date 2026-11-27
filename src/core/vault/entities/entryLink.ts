/** A website of an entry that is safe to put into `href`. */
export interface EntryLink {
  href: string
  /** What the card shows: the host (with a port, if any), punycode for non-Latin domains. */
  host: string
}

/** Anything else (`javascript:`, `data:`, `file:` …) stays plain text. */
const SAFE_PROTOCOLS: ReadonlySet<string> = new Set(['http:', 'https:'])
const SCHEME_PATTERN = /^[a-z][a-z\d+.-]*:\/\//i
const DEFAULT_SCHEME = 'https://'
/** An address never contains spaces; browsers would still percent-encode «1.1 — роутер» into a host. */
const WHITESPACE_PATTERN = /\s/
/** After parsing: dot-separated labels of letters, digits and dashes (punycode included) — or IPv6. */
const DOMAIN_OR_IPV4_PATTERN = /^(?:[a-z\d-]+\.)+[a-z\d-]+$/i
const IPV6_PATTERN = /^\[[\da-f:.]+\]$/i
const LOCALHOST = 'localhost'
/**
 * `[scheme://]user:` then everything up to the LAST `@`: «http://admin:S3cret@10.0.0.1».
 * Errs towards masking (a `/` or a space may be part of the password; `mailto:a@b` is masked too).
 */
const URL_PASSWORD_PATTERN = /^((?:[a-z][a-z\d+.-]*:\/\/)?[^\s/:@]*:(?!\/\/)).*@/i
const MASKED_PASSWORD = '•••'

/** «Gmail» or «роутер» are names, not sites: a host needs a dot (domain, IPv4), IPv6 or localhost. */
function isPlausibleHost(hostname: string): boolean {
  return DOMAIN_OR_IPV4_PATTERN.test(hostname) || IPV6_PATTERN.test(hostname) || hostname === LOCALHOST
}

/** `user@host` hides the real host behind a familiar name (`github.com@evil.example`). */
function hasCredentials(parsed: URL): boolean {
  return parsed.username !== '' || parsed.password !== ''
}

function parseUrl(candidate: string): URL | null {
  try {
    return new URL(candidate)
  } catch {
    return null
  }
}

/** «github.com/login» → https://github.com/login; null when the text is not a safe web address. */
export function buildEntryLink(url: string | undefined): EntryLink | null {
  const text = (url ?? '').trim()
  if (text === '' || WHITESPACE_PATTERN.test(text)) return null
  const candidate = SCHEME_PATTERN.test(text) ? text : `${DEFAULT_SCHEME}${text}`
  const parsed = parseUrl(candidate)
  if (!parsed || !SAFE_PROTOCOLS.has(parsed.protocol)) return null
  if (hasCredentials(parsed) || !isPlausibleHost(parsed.hostname)) return null
  return { href: parsed.href, host: parsed.host }
}

/** A password typed into the address is shown and searched as «•••», like any other secret. */
export function maskUrlPassword(url: string): string {
  return url.replace(URL_PASSWORD_PATTERN, `$1${MASKED_PASSWORD}@`)
}
