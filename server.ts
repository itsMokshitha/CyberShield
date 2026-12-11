import express from 'express';
import dns from 'node:dns/promises';
import net from 'node:net';
import tls from 'node:tls';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const REQUEST_TIMEOUT_MS = 6000;

interface RateBucket {
  count: number;
  resetAt: number;
}

const rateBuckets = new Map<string, RateBucket>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 40;

function checkRateLimit(clientKey: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(clientKey);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(clientKey, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (bucket.count >= RATE_LIMIT_MAX) {
    return false;
  }
  bucket.count += 1;
  return true;
}

function parseIPv4Octets(ip: string): number[] | null {
  const parts = ip.split('.');
  if (parts.length !== 4) return null;
  const nums = parts.map((p) => Number(p));
  if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return null;
  return nums;
}

interface IpClassification {
  isPublic: boolean;
  scope: string;
  rfc: string;
  description: string;
}

function classifyIpAddress(rawIp: string): IpClassification {
  const ip = rawIp.trim().toLowerCase();
  const version = net.isIP(ip);

  if (version === 4) {
    const oct = parseIPv4Octets(ip);
    if (!oct) {
      return { isPublic: false, scope: 'Invalid', rfc: 'N/A', description: 'Malformed IPv4 address.' };
    }
    const [a, b, c] = oct;
    if (a === 10) {
      return {
        isPublic: false,
        scope: 'Private Network (LAN)',
        rfc: 'RFC 1918',
        description: 'Reserved for internal corporate and home networks. Not routable on the public internet.',
      };
    }
    if (a === 172 && b >= 16 && b <= 31) {
      return {
        isPublic: false,
        scope: 'Private Network (LAN)',
        rfc: 'RFC 1918',
        description: 'Reserved for private internal networks such as cloud VPCs and office subnets.',
      };
    }
    if (a === 192 && b === 168) {
      return {
        isPublic: false,
        scope: 'Private Network (LAN)',
        rfc: 'RFC 1918',
        description: 'Standard private address range used by home routers and local networks.',
      };
    }
    if (a === 127) {
      return {
        isPublic: false,
        scope: 'Loopback',
        rfc: 'RFC 1122',
        description: 'Points back to the local device itself (localhost) for internal testing.',
      };
    }
    if (a === 169 && b === 254) {
      return {
        isPublic: false,
        scope: 'Link-Local / Cloud Metadata',
        rfc: 'RFC 3927',
        description: 'Auto-assigned link-local range; also used by cloud providers for instance metadata services.',
      };
    }
    if (a === 100 && b >= 64 && b <= 127) {
      return {
        isPublic: false,
        scope: 'Carrier-Grade NAT (CGNAT)',
        rfc: 'RFC 6598',
        description: 'Shared address space used by ISPs to translate multiple subscribers behind shared public IPs.',
      };
    }
    if (
      (a === 192 && b === 0 && c === 2) ||
      (a === 198 && b === 51 && c === 100) ||
      (a === 203 && b === 0 && c === 113)
    ) {
      return {
        isPublic: false,
        scope: 'Documentation / Test-Net',
        rfc: 'RFC 5737',
        description: 'Reserved specifically for documentation, textbooks, and safe cybersecurity examples.',
      };
    }
    if (a === 0 || a >= 224) {
      return {
        isPublic: false,
        scope: a >= 224 && a <= 239 ? 'Multicast' : 'Reserved / Special',
        rfc: 'RFC 6890',
        description: 'Special-purpose range not assigned to standard public internet hosts.',
      };
    }
    return {
      isPublic: true,
      scope: 'Public Unicast',
      rfc: 'Global Internet',
      description: 'Globally routable public IPv4 address reachable across the internet.',
    };
  }

  if (version === 6) {
    if (ip === '::1') {
      return {
        isPublic: false,
        scope: 'IPv6 Loopback',
        rfc: 'RFC 4291',
        description: 'IPv6 equivalent of localhost (127.0.0.1), referencing the local machine.',
      };
    }
    if (ip === '::') {
      return {
        isPublic: false,
        scope: 'Unspecified IPv6',
        rfc: 'RFC 4291',
        description: 'Represents the absence of a configured IPv6 address.',
      };
    }
    if (ip.startsWith('::ffff:')) {
      const mapped = ip.slice(7);
      if (net.isIP(mapped) === 4) {
        return classifyIpAddress(mapped);
      }
      return {
        isPublic: false,
        scope: 'IPv4-Mapped IPv6',
        rfc: 'RFC 4291',
        description: 'IPv6 representation of an IPv4 address.',
      };
    }
    if (ip.startsWith('fc') || ip.startsWith('fd')) {
      return {
        isPublic: false,
        scope: 'Unique Local IPv6 (ULA)',
        rfc: 'RFC 4193',
        description: 'Private IPv6 range intended for local communications within a site.',
      };
    }
    if (ip.startsWith('fe8') || ip.startsWith('fe9') || ip.startsWith('fea') || ip.startsWith('feb')) {
      return {
        isPublic: false,
        scope: 'Link-Local IPv6',
        rfc: 'RFC 4291',
        description: 'Valid only on a single local network segment.',
      };
    }
    if (ip.startsWith('ff')) {
      return {
        isPublic: false,
        scope: 'Multicast IPv6',
        rfc: 'RFC 4291',
        description: 'Used for one-to-many multicast traffic.',
      };
    }
    if (ip.startsWith('2001:db8:') || ip.startsWith('2001:0db8:')) {
      return {
        isPublic: false,
        scope: 'Documentation IPv6',
        rfc: 'RFC 3849',
        description: 'Reserved for documentation and educational examples.',
      };
    }
    return {
      isPublic: true,
      scope: 'Public Global IPv6',
      rfc: 'Global Internet',
      description: 'Globally routable IPv6 address on the public internet.',
    };
  }

  return { isPublic: false, scope: 'Invalid', rfc: 'N/A', description: 'Not a valid IP address.' };
}

function isBlockedHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase().replace(/\.$/, '');
  if (!lower) return true;
  if (
    lower === 'localhost' ||
    lower.endsWith('.localhost') ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal') ||
    lower.endsWith('.home.arpa') ||
    lower === 'metadata.google.internal' ||
    lower === 'metadata'
  ) {
    return true;
  }
  return false;
}

async function validateAndResolvePublicUrl(rawInput: string): Promise<{
  url: URL;
  resolvedIps: string[];
}> {
  let trimmed = rawInput.trim();
  if (!trimmed || trimmed.length > 2048) {
    throw new Error('Please enter a valid website URL (max 2048 characters).');
  }
  if (!/^https?:\/\//i.test(trimmed)) {
    trimmed = `https://${trimmed}`;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('Invalid URL syntax. Example: https://example.com');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only HTTP and HTTPS protocols are permitted for safe checks.');
  }

  if (parsed.username || parsed.password) {
    throw new Error('URLs containing embedded credentials are not allowed.');
  }

  const hostname = parsed.hostname;
  if (isBlockedHostname(hostname)) {
    throw new Error('Local, internal, and private hostnames cannot be scanned.');
  }

  if (net.isIP(hostname)) {
    const info = classifyIpAddress(hostname);
    if (!info.isPublic) {
      throw new Error(`Blocked non-public IP address (${info.scope}). Only public websites are permitted.`);
    }
    return { url: parsed, resolvedIps: [hostname] };
  }

  let records: { address: string; family: number }[];
  try {
    records = await dns.lookup(hostname, { all: true });
  } catch {
    throw new Error(`Could not resolve domain "${hostname}". Verify the domain exists.`);
  }

  if (!records.length) {
    throw new Error(`No DNS records found for "${hostname}".`);
  }

  for (const rec of records) {
    const info = classifyIpAddress(rec.address);
    if (!info.isPublic) {
      throw new Error(`Domain resolves to a restricted network address (${info.scope}) and cannot be scanned.`);
    }
  }

  return {
    url: parsed,
    resolvedIps: [...new Set(records.map((r) => r.address))],
  };
}

interface TlsCertificateInfo {
  available: boolean;
  authorized: boolean;
  protocol: string | null;
  issuer: string | null;
  subject: string | null;
  validFrom: string | null;
  validTo: string | null;
  daysRemaining: number | null;
  error?: string;
}

function inspectTlsCertificate(ip: string, hostname: string, port: number): Promise<TlsCertificateInfo> {
  return new Promise((resolve) => {
    let settled = false;
    const done = (result: TlsCertificateInfo) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    const socket = tls.connect(
      {
        host: ip,
        port,
        servername: net.isIP(hostname) ? undefined : hostname,
        rejectUnauthorized: false,
        timeout: 4500,
      },
      () => {
        try {
          const cert = socket.getPeerCertificate();
          const protocol = socket.getProtocol();
          const authorized = socket.authorized;
          socket.end();

          if (!cert || !Object.keys(cert).length) {
            done({
              available: false,
              authorized: false,
              protocol,
              issuer: null,
              subject: null,
              validFrom: null,
              validTo: null,
              daysRemaining: null,
              error: 'No TLS certificate presented by server.',
            });
            return;
          }

          const validToDate = cert.valid_to ? new Date(cert.valid_to) : null;
          const daysRemaining =
            validToDate && !Number.isNaN(validToDate.getTime())
              ? Math.floor((validToDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
              : null;

          const issuerObj = cert.issuer as Record<string, string> | undefined;
          const subjectObj = cert.subject as Record<string, string> | undefined;

          done({
            available: true,
            authorized,
            protocol,
            issuer: issuerObj?.O || issuerObj?.CN || 'Unknown Issuer',
            subject: subjectObj?.CN || hostname,
            validFrom: cert.valid_from || null,
            validTo: cert.valid_to || null,
            daysRemaining,
          });
        } catch {
          socket.destroy();
          done({
            available: false,
            authorized: false,
            protocol: null,
            issuer: null,
            subject: null,
            validFrom: null,
            validTo: null,
            daysRemaining: null,
            error: 'Unable to parse TLS certificate details.',
          });
        }
      }
    );

    socket.on('timeout', () => {
      socket.destroy();
      done({
        available: false,
        authorized: false,
        protocol: null,
        issuer: null,
        subject: null,
        validFrom: null,
        validTo: null,
        daysRemaining: null,
        error: 'TLS handshake timed out.',
      });
    });

    socket.on('error', () => {
      socket.destroy();
      done({
        available: false,
        authorized: false,
        protocol: null,
        issuer: null,
        subject: null,
        validFrom: null,
        validTo: null,
        daysRemaining: null,
        error: 'HTTPS/TLS port 443 is unreachable or refused connection.',
      });
    });
  });
}

async function safeFetchHeaders(initialUrl: URL): Promise<{
  finalUrl: string;
  statusCode: number;
  redirects: string[];
  headers: Record<string, string>;
  responseTimeMs: number;
}> {
  let currentUrl = initialUrl;
  const redirects: string[] = [];
  const start = Date.now();

  for (let hop = 0; hop <= 3; hop += 1) {
    await validateAndResolvePublicUrl(currentUrl.toString());

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    let res: Response;
    try {
      res = await fetch(currentUrl.toString(), {
        method: 'HEAD',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'CyberShield-Security-Checker/1.0 (Passive Header Audit)',
        },
      });
      if (res.status === 405 || res.status === 403) {
        clearTimeout(timer);
        const getController = new AbortController();
        const getTimer = setTimeout(() => getController.abort(), REQUEST_TIMEOUT_MS);
        try {
          res = await fetch(currentUrl.toString(), {
            method: 'GET',
            redirect: 'manual',
            signal: getController.signal,
            headers: {
              'User-Agent': 'CyberShield-Security-Checker/1.0 (Passive Header Audit)',
            },
          });
          // Immediately cancel response body stream so we only inspect headers
          await res.body?.cancel().catch(() => {});
        } finally {
          clearTimeout(getTimer);
        }
      }
    } finally {
      clearTimeout(timer);
    }

    if (res.status >= 300 && res.status < 400 && res.headers.get('location') && hop < 3) {
      const nextUrl = new URL(res.headers.get('location')!, currentUrl);
      redirects.push(nextUrl.toString());
      currentUrl = nextUrl;
      continue;
    }

    const headerMap: Record<string, string> = {};
    res.headers.forEach((value, key) => {
      headerMap[key.toLowerCase()] = value;
    });

    return {
      finalUrl: currentUrl.toString(),
      statusCode: res.status,
      redirects,
      headers: headerMap,
      responseTimeMs: Date.now() - start,
    };
  }

  throw new Error('Too many redirects while inspecting the website.');
}

async function fetchPublicIpIntelligence(ip: string): Promise<Record<string, unknown>> {
  const encoded = encodeURIComponent(ip);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(`https://ipwho.is/${encoded}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const data = (await res.json()) as Record<string, unknown>;
      if (data.success !== false) {
        return { source: 'ipwho.is', data };
      }
    }
  } catch {
    // Fall back to secondary provider below
  } finally {
    clearTimeout(timer);
  }

  const controller2 = new AbortController();
  const timer2 = setTimeout(() => controller2.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res2 = await fetch(`https://ipapi.co/${encoded}/json/`, {
      signal: controller2.signal,
      headers: { Accept: 'application/json' },
    });
    if (res2.ok) {
      const data2 = (await res2.json()) as Record<string, unknown>;
      if (!data2.error) {
        return { source: 'ipapi.co', data: data2 };
      }
    }
  } catch {
    // Fallback handled gracefully
  } finally {
    clearTimeout(timer2);
  }

  return { source: 'local-fallback', data: {} };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.use('/api', (req, res, next) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({ error: 'Rate limit exceeded. Please wait a moment before running more checks.' });
      return;
    }
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/hibp-range/:prefix', async (req, res) => {
    const prefix = String(req.params.prefix || '').toUpperCase();
    if (!/^[0-9A-F]{5}$/.test(prefix)) {
      res.status(400).json({ error: 'Invalid SHA-1 prefix. Exactly 5 hexadecimal characters are required.' });
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const hibpRes = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
        signal: controller.signal,
        headers: {
          'Add-Padding': 'true',
          'User-Agent': 'CyberShield-AI-Password-Breach-Check/1.0',
        },
      });
      if (!hibpRes.ok) {
        res.status(502).json({ error: 'Breach lookup service temporarily unavailable.' });
        return;
      }
      const text = await hibpRes.text();
      res.type('text/plain').send(text);
    } catch {
      res.status(502).json({ error: 'Could not reach Have I Been Pwned range API.' });
    } finally {
      clearTimeout(timer);
    }
  });

  app.post('/api/ip-check', async (req, res) => {
    try {
      const rawIp = typeof req.body?.ip === 'string' ? req.body.ip.trim() : '';
      let targetIp = rawIp;

      if (!targetIp || targetIp === 'self') {
        const forwarded = req.headers['x-forwarded-for'];
        const firstForwarded = Array.isArray(forwarded)
          ? forwarded[0]
          : typeof forwarded === 'string'
            ? forwarded.split(',')[0].trim()
            : '';
        const candidate = firstForwarded || req.socket.remoteAddress || '';
        const cleaned = candidate.replace(/^::ffff:/, '');
        if (cleaned && classifyIpAddress(cleaned).isPublic) {
          targetIp = cleaned;
        } else {
          // Resolve public egress IP via ipwho.is when running on local dev/container
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
          try {
            const selfRes = await fetch('https://ipwho.is/', { signal: controller.signal });
            if (selfRes.ok) {
              const selfData = (await selfRes.json()) as { ip?: string };
              targetIp = selfData.ip || '8.8.8.8';
            } else {
              targetIp = '8.8.8.8';
            }
          } catch {
            targetIp = '8.8.8.8';
          } finally {
            clearTimeout(timer);
          }
        }
      }

      const ipVersion = net.isIP(targetIp);
      if (ipVersion === 0) {
        res.status(400).json({
          error: 'Please enter a valid IPv4 (e.g., 8.8.8.8) or IPv6 (e.g., 2606:4700:4700::1111) address.',
        });
        return;
      }

      const classification = classifyIpAddress(targetIp);

      if (!classification.isPublic) {
        res.json({
          ip: targetIp,
          version: `IPv${ipVersion}`,
          isPublic: false,
          scope: classification.scope,
          rfc: classification.rfc,
          scopeDescription: classification.description,
          country: 'Not Applicable (Non-Public Range)',
          region: 'Local / Reserved',
          city: 'N/A',
          postal: 'N/A',
          latitude: null,
          longitude: null,
          timezone: 'Local',
          isp: 'Internal / Unassigned',
          org: classification.scope,
          asn: 'None (Not BGP Routed)',
          reverseDns: [],
          securityNotes: [
            `${targetIp} belongs to ${classification.scope} (${classification.rfc}).`,
            'This address does not belong to a specific public ISP or geographic city because it is not routed on the global internet.',
            'Seeing a private IP in an external email header usually represents an internal mail relay hop before leaving the sender organization.',
          ],
          source: 'local-rfc-classifier',
        });
        return;
      }

      const [intelResult, reverseDns] = await Promise.all([
        fetchPublicIpIntelligence(targetIp),
        dns.reverse(targetIp).catch(() => [] as string[]),
      ]);

      const source = intelResult.source as string;
      const d = (intelResult.data || {}) as Record<string, unknown>;
      const conn = (d.connection || {}) as Record<string, unknown>;
      const tz = (d.timezone || {}) as Record<string, unknown>;

      const country =
        source === 'ipwho.is'
          ? String(d.country || 'Unknown')
          : String(d.country_name || d.country || 'Unknown');
      const countryCode = String(d.country_code || '');
      const region = String(d.region || 'Unknown');
      const city = String(d.city || 'Unknown');
      const postal = String(d.postal || 'N/A');
      const latitude = typeof d.latitude === 'number' ? d.latitude : null;
      const longitude = typeof d.longitude === 'number' ? d.longitude : null;
      const timezone =
        source === 'ipwho.is'
          ? String(tz.id || 'Unknown')
          : String(d.timezone || 'Unknown');
      const isp =
        source === 'ipwho.is'
          ? String(conn.isp || d.isp || 'Unknown')
          : String(d.org || 'Unknown');
      const org =
        source === 'ipwho.is'
          ? String(conn.org || conn.isp || 'Unknown')
          : String(d.org || 'Unknown');
      const asnNumber =
        source === 'ipwho.is'
          ? conn.asn
            ? `AS${conn.asn}`
            : 'Unknown'
          : String(d.asn || 'Unknown');
      const domain = source === 'ipwho.is' && conn.domain ? String(conn.domain) : null;

      const isHostingLikely = /amazon|aws|google|microsoft|azure|cloudflare|digitalocean|hetzner|ovh|linode|akamai|fastly|oracle|vultr/i.test(
        `${isp} ${org}`
      );

      const securityNotes: string[] = [
        `Public IPv${ipVersion} address routed via ${asnNumber} (${org}).`,
        reverseDns.length > 0
          ? `Reverse DNS (PTR) resolves to ${reverseDns[0]}, which helps verify legitimate server identity.`
          : 'No Reverse DNS (PTR) hostname is published for this IP. Legitimate mail servers typically publish matching PTR records.',
        isHostingLikely
          ? 'This IP belongs to a cloud, CDN, or hosting infrastructure provider rather than a residential ISP. Phishing kits and legitimate web services alike commonly run on cloud IPs.'
          : 'This IP appears assigned to a regional ISP or enterprise network rather than a major cloud provider.',
        'IP geolocation reflects the ISP or routing block registration (typically accurate to city/region level, never a street address).',
      ];

      res.json({
        ip: targetIp,
        version: `IPv${ipVersion}`,
        isPublic: true,
        scope: classification.scope,
        rfc: classification.rfc,
        scopeDescription: classification.description,
        country: countryCode ? `${country} (${countryCode})` : country,
        region,
        city,
        postal,
        latitude,
        longitude,
        timezone,
        isp,
        org,
        asn: asnNumber,
        domain,
        isHostingLikely,
        reverseDns,
        securityNotes,
        source,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to complete IP lookup.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/website-check', async (req, res) => {
    try {
      const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
      const { url, resolvedIps } = await validateAndResolvePublicUrl(rawUrl);

      const hostname = url.hostname;
      const httpsUrl = new URL(url.toString());
      httpsUrl.protocol = 'https:';
      const tlsPort = httpsUrl.port ? Number(httpsUrl.port) : 443;

      const [tlsInfo, fetchResult, txtRecords, dmarcRecords] = await Promise.all([
        inspectTlsCertificate(resolvedIps[0], hostname, tlsPort),
        safeFetchHeaders(httpsUrl).catch(async () => {
          // Fallback to HTTP if HTTPS fails so we can report HTTPS unavailability accurately
          const httpUrl = new URL(url.toString());
          httpUrl.protocol = 'http:';
          return safeFetchHeaders(httpUrl);
        }),
        dns.resolveTxt(hostname).catch(() => [] as string[][]),
        dns.resolveTxt(`_dmarc.${hostname}`).catch(() => [] as string[][]),
      ]);

      const finalParsed = new URL(fetchResult.finalUrl);
      const httpsAvailable = finalParsed.protocol === 'https:' && tlsInfo.available;

      const h = fetchResult.headers;
      const headerAudit = [
        {
          name: 'Strict-Transport-Security (HSTS)',
          key: 'strict-transport-security',
          present: Boolean(h['strict-transport-security']),
          value: h['strict-transport-security'] || null,
          weight: 18,
          explanation:
            'Forces browsers to always connect over encrypted HTTPS, preventing SSL-stripping downgrade attacks.',
          recommendation:
            'Enable HSTS header with a max-age of at least 31536000 seconds (1 year) and includeSubDomains.',
        },
        {
          name: 'Content-Security-Policy (CSP)',
          key: 'content-security-policy',
          present: Boolean(h['content-security-policy']),
          value: h['content-security-policy'] || null,
          weight: 18,
          explanation:
            'Restricts which scripts, styles, and resources can execute on the page, strongly defending against Cross-Site Scripting (XSS).',
          recommendation:
            'Define a Content-Security-Policy restricting default-src and script-src to trusted origins.',
        },
        {
          name: 'X-Frame-Options',
          key: 'x-frame-options',
          present: Boolean(h['x-frame-options']) || /frame-ancestors/i.test(h['content-security-policy'] || ''),
          value: h['x-frame-options'] || (/frame-ancestors/i.test(h['content-security-policy'] || '') ? 'Covered by CSP frame-ancestors' : null),
          weight: 12,
          explanation:
            'Prevents attackers from embedding this site inside an invisible iframe to conduct clickjacking attacks.',
          recommendation: 'Set X-Frame-Options: DENY or SAMEORIGIN (or CSP frame-ancestors).',
        },
        {
          name: 'X-Content-Type-Options',
          key: 'x-content-type-options',
          present: (h['x-content-type-options'] || '').toLowerCase() === 'nosniff',
          value: h['x-content-type-options'] || null,
          weight: 10,
          explanation:
            'Stops browsers from MIME-sniffing files away from their declared Content-Type, blocking disguised script execution.',
          recommendation: 'Add X-Content-Type-Options: nosniff to all HTTP responses.',
        },
        {
          name: 'Referrer-Policy',
          key: 'referrer-policy',
          present: Boolean(h['referrer-policy']),
          value: h['referrer-policy'] || null,
          weight: 8,
          explanation:
            'Controls how much URL path information is shared in the Referer header when navigating to external websites.',
          recommendation: 'Set Referrer-Policy: strict-origin-when-cross-origin or no-referrer.',
        },
        {
          name: 'Permissions-Policy',
          key: 'permissions-policy',
          present: Boolean(h['permissions-policy']),
          value: h['permissions-policy'] || null,
          weight: 6,
          explanation:
            'Limits browser features (camera, microphone, geolocation, payment) available to the page and embedded frames.',
          recommendation: 'Add a Permissions-Policy header disabling unused browser sensors.',
        },
      ];

      const flatTxt = txtRecords.map((r) => r.join(''));
      const flatDmarc = dmarcRecords.map((r) => r.join(''));
      const hasSpf = flatTxt.some((t) => /^v=spf1/i.test(t.trim()));
      const hasDmarc = flatDmarc.some((t) => /^v=DMARC1/i.test(t.trim()));

      let score = 0;
      if (httpsAvailable) score += 20;
      if (tlsInfo.authorized && (tlsInfo.daysRemaining === null || tlsInfo.daysRemaining > 0)) score += 8;
      for (const item of headerAudit) {
        if (item.present) score += item.weight;
      }
      score = Math.min(100, score);

      const grade =
        score >= 90 ? 'A+' : score >= 80 ? 'A' : score >= 68 ? 'B' : score >= 52 ? 'C' : score >= 35 ? 'D' : 'F';

      const recommendations: string[] = [];
      if (!httpsAvailable) {
        recommendations.push('Deploy a valid TLS certificate and redirect all HTTP traffic to HTTPS immediately.');
      } else if (!tlsInfo.authorized) {
        recommendations.push('Replace the untrusted or self-signed TLS certificate with one issued by a trusted Certificate Authority.');
      }
      if (tlsInfo.daysRemaining !== null && tlsInfo.daysRemaining < 30) {
        recommendations.push(`TLS certificate expires in ${tlsInfo.daysRemaining} days — configure automated certificate renewal.`);
      }
      for (const item of headerAudit) {
        if (!item.present) {
          recommendations.push(item.recommendation);
        }
      }
      if (!hasSpf || !hasDmarc) {
        recommendations.push(
          'Publish DNS SPF and DMARC TXT records to prevent attackers from spoofing emails using this domain.'
        );
      }
      if (recommendations.length === 0) {
        recommendations.push('Strong baseline web security posture detected. Continue monitoring certificate renewals and CSP rules.');
      }

      res.json({
        inputUrl: rawUrl,
        normalizedUrl: url.toString(),
        finalUrl: fetchResult.finalUrl,
        hostname,
        resolvedIps,
        statusCode: fetchResult.statusCode,
        responseTimeMs: fetchResult.responseTimeMs,
        redirects: fetchResult.redirects,
        httpsAvailable,
        tls: tlsInfo,
        serverHeader: h['server'] || null,
        headers: headerAudit,
        dnsEmailAuth: {
          hasSpf,
          hasDmarc,
        },
        score,
        grade,
        recommendations,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to inspect website.';
      const status = /valid|syntax|only http|blocked|restricted|credentials|resolve/i.test(message) ? 400 : 502;
      res.status(status).json({ error: message });
    }
  });

  const reportsDir = path.resolve(__dirname, 'public', 'reports');
  app.get('/downloads/report.pdf', (_req, res) => {
    res.download(
      path.join(reportsDir, 'CyberShield_AI_Project_Report_50_Pages.pdf'),
      'CyberShield_AI_Project_Report_50_Pages.pdf'
    );
  });
  app.get('/downloads/report.docx', (_req, res) => {
    res.download(
      path.join(reportsDir, 'CyberShield_AI_Project_Report_50_Pages.docx'),
      'CyberShield_AI_Project_Report_50_Pages.docx'
    );
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CyberShield AI server running on http://localhost:${PORT}`);
  });
}

startServer();
