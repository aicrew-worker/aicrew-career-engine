/** Public, read-only ATS feeds. Never accepts a caller-supplied network URL. */
export const MAX_RESPONSE_BYTES = 16_000_000;
const BOARD = /^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/;
const ID = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,199}$/;
const PROVIDERS = new Set(['ashby', 'greenhouse', 'lever']);
const txt = (v, max = 60000) => typeof v === 'string' ? v.slice(0, max).trim() : '';
const iso = value => typeof value === 'string' && Number.isFinite(Date.parse(value)) ? new Date(value).toISOString() : null;

export function plainText(value) {
  let s = txt(value, 250000);
  const entities = {amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' '};
  for (let i = 0; i < 3; i++) {
    s = s.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (all, key) => {
      if (key[0] !== '#') return entities[key.toLowerCase()] ?? all;
      const n = key[1].toLowerCase() === 'x' ? parseInt(key.slice(2), 16) : Number(key.slice(1));
      return n > 0 && n <= 0x10ffff && !(n >= 0xd800 && n <= 0xdfff) ? String.fromCodePoint(n) : '';
    });
  }
  return s.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<\/?(?:p|div|li|br|h[1-6]|section|ul|ol)\b[^>]*>/gi, '\n')
    .replace(/<[^>]*>/g, '').replace(/[\t \r]+/g, ' ').replace(/\n\s*\n+/g, '\n')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, 60000);
}

export function canonicalJobUrl(value) {
  try {
    const u = new URL(value);
    if (u.protocol !== 'https:' || u.username || u.password || (u.port && u.port !== '443')) return '';
    u.hash = '';
    for (const k of [...u.searchParams.keys()]) if (/^(utm_|ref$|source$|trackingid$)/i.test(k)) u.searchParams.delete(k);
    u.searchParams.sort();
    if (/^(jobs\.ashbyhq\.com|jobs(?:\.eu)?\.lever\.co|(?:boards|job-boards)\.greenhouse\.io)$/.test(u.hostname)) {
      u.pathname = u.pathname.replace(/\/(?:application|apply|applyManually)\/?$/, '').replace(/\/$/, '');
      if (u.hostname === 'boards.greenhouse.io') u.hostname = 'job-boards.greenhouse.io';
    }
    return u.toString().replace(/\/$/, '');
  } catch { return ''; }
}

export function jobIdentity(job) {
  if (job?.source && job?.source_board && job?.source_id) return `${job.source}:${job.source_board.toLowerCase()}:${job.source_id}`;
  return canonicalJobUrl(job?.url) || String(job?.id || '');
}

function configuredBoard(board) {
  if (!board || !PROVIDERS.has(board.provider) || !BOARD.test(board.board) || !txt(board.company, 200)) throw new Error('invalid_board');
  return {provider: board.provider, board: board.board, company: txt(board.company, 200)};
}

function endpoint(b, skip = 0) {
  if (b.provider === 'ashby') return `https://api.ashbyhq.com/posting-api/job-board/${b.board}?includeCompensation=true`;
  if (b.provider === 'greenhouse') return `https://boards-api.greenhouse.io/v1/boards/${b.board}/jobs?content=true`;
  return `https://api.lever.co/v0/postings/${b.board}?mode=json&limit=100&skip=${skip}`;
}

async function readJson(url, fetchImpl, signal) {
  const response = await fetchImpl(url, {method: 'GET', redirect: 'error', signal, headers: {Accept: 'application/json'}});
  if (!response.ok || response.redirected) throw new Error('feed_http_error');
  const size = Number(response.headers.get('content-length'));
  if (Number.isFinite(size) && size > MAX_RESPONSE_BYTES) throw new Error('feed_too_large');
  if (!response.body?.getReader) throw new Error('feed_stream_unavailable');
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let total = 0, content = '';
  try {
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_RESPONSE_BYTES) { await reader.cancel(); throw new Error('feed_too_large'); }
      content += decoder.decode(value, {stream: true});
    }
    content += decoder.decode();
  } finally { reader.releaseLock(); }
  try { return JSON.parse(content); } catch { throw new Error('feed_invalid_json'); }
}

function range(min, max, currency, interval, summary = '') {
  if (typeof min !== 'number' || typeof max !== 'number' || !Number.isFinite(min) || !Number.isFinite(max) || min < 0 || max < min) return null;
  return {min, max, currency: txt(currency, 8).toUpperCase(), interval: txt(interval, 30).toLowerCase(), summary: txt(summary, 500)};
}

function ashbySalary(compensation) {
  if (!compensation || typeof compensation !== 'object') return null;
  const components = Array.isArray(compensation.summaryComponents) ? compensation.summaryComponents : [];
  const salaries = components.filter(c => c?.compensationType === 'Salary');
  if (salaries.length !== 1) return null; // Do not collapse distinct geography/compensation tiers into one offer.
  const c = salaries[0];
  return range(c.minValue, c.maxValue, c.currencyCode, c.interval === '1 YEAR' ? 'year' : c.interval, compensation.scrapeableCompensationSalarySummary);
}

function normalize(b, raw, fetchedAt) {
  if (!raw || typeof raw !== 'object') return null;
  let sourceId, url, title, location, description, postedAt = null, updatedAt = null, dateBasis = null, salary = null, remote = false, country = '';
  if (b.provider === 'ashby') {
    if (raw.isListed !== true) return null;
    try {
      const u = new URL(raw.jobUrl);
      const pieces = u.pathname.split('/').filter(Boolean);
      if (u.protocol !== 'https:' || u.hostname !== 'jobs.ashbyhq.com' || u.username || u.password || u.port || pieces.length !== 2 || pieces[0].toLowerCase() !== b.board.toLowerCase() || !ID.test(pieces[1])) return null;
      sourceId = pieces[1];
      url = `https://jobs.ashbyhq.com/${b.board}/${sourceId}`;
    } catch { return null; }
    title = txt(raw.title, 300);
    location = [raw.location, ...(Array.isArray(raw.secondaryLocations) ? raw.secondaryLocations.slice(0, 20).map(x => x?.location) : [])].filter(x => typeof x === 'string').join(' | ');
    description = raw.descriptionPlain ? txt(raw.descriptionPlain) : plainText(raw.descriptionHtml);
    postedAt = iso(raw.publishedAt); dateBasis = postedAt ? 'last_published' : null;
    remote = raw.workplaceType === 'Remote';
    country = txt(raw.address?.postalAddress?.addressCountry, 80);
    salary = ashbySalary(raw.compensation);
  } else if (b.provider === 'greenhouse') {
    // Prospect pools are not a specific open role.
    if (raw.internal_job_id === null || !ID.test(String(raw.id ?? ''))) return null;
    sourceId = String(raw.id); url = `https://job-boards.greenhouse.io/${b.board}/jobs/${sourceId}`;
    title = txt(raw.title, 300); location = txt(raw.location?.name, 600);
    description = plainText(raw.content);
    updatedAt = iso(raw.updated_at); // This is not the publication date.
    postedAt = iso(raw.first_published); dateBasis = postedAt ? 'first_published' : null;
  } else {
    if (!ID.test(String(raw.id ?? ''))) return null;
    sourceId = String(raw.id); url = `https://jobs.lever.co/${b.board}/${sourceId}`;
    title = txt(raw.text, 300);
    location = [raw.categories?.location, ...(Array.isArray(raw.categories?.allLocations) ? raw.categories.allLocations.slice(0, 20) : [])].filter(x => typeof x === 'string').filter((v, i, a) => a.indexOf(v) === i).join(' | ');
    description = [txt(raw.descriptionPlain) || plainText(raw.description), ...(Array.isArray(raw.lists) ? raw.lists.slice(0, 40).map(x => plainText(`${x?.text || ''}\n${x?.content || ''}`)) : []), txt(raw.additionalPlain) || plainText(raw.additional)].filter(Boolean).join('\n');
    remote = raw.workplaceType === 'remote'; country = txt(raw.country, 80);
    if (raw.salaryRange) salary = range(raw.salaryRange.min, raw.salaryRange.max, raw.salaryRange.currency, raw.salaryRange.interval, raw.salaryDescriptionPlain);
  }
  if (!title || !description) return null;
  return {id: `${b.provider}:${b.board.toLowerCase()}:${sourceId}`, source: b.provider, source_board: b.board.toLowerCase(), source_id: sourceId,
    requisition_id: txt(raw.requisition_id, 200), company: b.company, title, url, location: txt(location, 1200), description: description.slice(0, 12000), description_truncated: description.length > 12000,
    posted_at: postedAt, updated_at: updatedAt, date_basis: dateBasis, fetched_at: fetchedAt, live_status: 'open', salary, remote, country};
}

function fairSelection(outputs, maxJobs) {
  const queues = outputs.map(output => output.jobs.sort((a, b) =>
    (Date.parse(b.posted_at) || 0) - (Date.parse(a.posted_at) || 0) || a.id.localeCompare(b.id)));
  const positions = queues.map(() => 0), selected = queues.map(() => []), unique = new Set();
  let remaining = true;
  while (remaining && unique.size < maxJobs) {
    remaining = false;
    for (let i = 0; i < queues.length && unique.size < maxJobs; i++) {
      while (positions[i] < queues[i].length) {
        remaining = true;
        const job = queues[i][positions[i]++];
        if (!unique.has(job.id)) { unique.add(job.id); selected[i].push(job); break; }
      }
    }
  }
  const omitted = queues.some((queue, i) => queue.slice(positions[i]).some(job => !unique.has(job.id)));
  return {selected, omitted};
}

/** Max 30 configured boards, serial bounded parsing, 12 seconds per board, 5 Lever pages. */
export async function discoverBoards(boards, {fetchImpl = fetch, now = new Date(), maxJobs = 500} = {}) {
  if (!Array.isArray(boards) || boards.length > 30) throw new Error('Expected at most 30 configured boards.');
  if (!Number.isInteger(maxJobs) || maxJobs < 1 || maxJobs > 1000) throw new Error('maxJobs must be 1–1000.');
  const fetchedAt = new Date(now).toISOString();
  const outputs = [];
  let truncated = false;
  for (let index = 0; index < boards.length; index++) {
      let b, timer;
      try {
        b = configuredBoard(boards[index]);
        const controller = new AbortController();
        timer = setTimeout(() => controller.abort(), 12000);
        const found = [];
        for (let page = 0; page < (b.provider === 'lever' ? 5 : 1); page++) {
          const data = await readJson(endpoint(b, page * 100), fetchImpl, controller.signal);
          const rows = b.provider === 'lever' ? data : data.jobs;
          if (!Array.isArray(rows) || rows.length > 10000) throw new Error('feed_invalid_schema');
          rows.sort((a, b) => (Date.parse(b?.publishedAt || b?.first_published) || 0) -
            (Date.parse(a?.publishedAt || a?.first_published) || 0) || String(a?.id || a?.jobUrl || '').localeCompare(String(b?.id || b?.jobUrl || '')));
          for (const raw of rows) {
            if (found.length >= maxJobs) { truncated = true; break; }
            const job = normalize(b, raw, fetchedAt);
            if (job) found.push(job);
          }
          if (b.provider !== 'lever' || rows.length < 100) break;
          if (page === 4) throw new Error('feed_page_limit');
        }
        outputs[index] = {jobs: found, error: null};
      } catch (error) {
        const code = ['invalid_board', 'feed_http_error', 'feed_too_large', 'feed_stream_unavailable', 'feed_invalid_json', 'feed_invalid_schema', 'feed_page_limit'].includes(error?.message) ? error.message : error?.name === 'AbortError' ? 'feed_timeout' : 'feed_unavailable';
        outputs[index] = {jobs: [], error: {provider: b?.provider || 'invalid', board: b?.board || '', code}};
      } finally { clearTimeout(timer); }
    // Retain only the fair global budget between boards, avoiding all-board descriptions in memory.
    const retained = fairSelection(outputs, maxJobs);
    truncated ||= retained.omitted;
    outputs.forEach((output, i) => { output.jobs = retained.selected[i]; });
  }
  const errors = outputs.flatMap(output => output.error ? [output.error] : []);
  const {selected} = fairSelection(outputs, maxJobs);
  const jobs = [];
  for (let i = 0; i < Math.max(0, ...selected.map(queue => queue.length)); i++) {
    for (const queue of selected) if (queue[i]) jobs.push(queue[i]);
  }
  if (truncated) errors.push({provider: 'all', board: '', code: 'result_limit'});
  return {jobs, errors};
}
