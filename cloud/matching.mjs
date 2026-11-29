/** Transparent candidate screening, never a hiring probability or automatic legal decision. */
import {canonicalJobUrl, jobIdentity} from './discovery.mjs';
export {canonicalJobUrl, jobIdentity};
const STOP = new Set('the and with that this from have will your our for you are can all work experience required requirements preferred years year ability knowledge skills strong using including role team company position must should minimum qualifications'.split(' '));
const str = v => typeof v === 'string' ? v : '';
const tokens = v => new Set((str(v).toLowerCase().match(/[a-z][a-z0-9+#.-]*|[가-힣]{2,}/g) || []).filter(x => x.length > 1 && !STOP.has(x)));
const terms = v => Array.isArray(v) ? v.filter(x => typeof x === 'string' && x.trim()).map(x => x.trim().toLowerCase()) : [];
const clean = v => str(v).trim().toLowerCase();
function includesTerm(text, term) {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i').test(text);
}
function samePrior(job, prior) {
  const url = canonicalJobUrl(job.url), oldUrl = canonicalJobUrl(prior?.url || prior?.official_url || '');
  if (url && oldUrl === url) return true;
  if (prior?.id && prior.id === job.id) return true;
  if (clean(prior?.company) !== clean(job.company)) return false;
  const oldId = str(prior?.job_id || prior?.requisition_id || prior?.source_id || prior?.id);
  return Boolean(oldId && [job.source_id, job.requisition_id].some(x => x && String(x) === oldId));
}
function excerpts(resume) {
  const seen = new Set();
  return resume.split(/\r?\n/).map(s => s.trim()).filter(s => {
    if (s.length < 35 || s.length > 1500 || /@|https?:\/\//i.test(s) || s.split(/\s+/).length < 6 || seen.has(s)) return false;
    seen.add(s); return true;
  }).map((text, i) => ({id: `E${i + 1}`, text}));
}

/** eligible means worth reviewing under supplied filters, not that every requirement is satisfied. */
export function evaluateJob(profile, job, history = []) {
  const criteria = profile?.criteria || {};
  const reasons = [], unknowns = [];
  if (Array.isArray(criteria.manual_review_notes)) {
    unknowns.push(...criteria.manual_review_notes.filter(note => typeof note === 'string' && note.trim())
      .slice(0, 20).map(note => `User review rule: ${note.trim().slice(0, 600)}`));
  }
  const resume = str(profile?.resume_text);
  const title = str(job?.title), location = str(job?.location), description = str(job?.description);
  if (job?.description_truncated) unknowns.push('Posting description was truncated by the resource limit; read the complete official posting before approval.');
  const duplicate = Array.isArray(history) && history.some(prior => samePrior(job, prior));
  let eligible = true;
  const exclude = reason => { eligible = false; reasons.push(reason); };
  if (duplicate) exclude('An earlier record exists for this posting; review history before proceeding.');
  if (job?.live_status === 'closed') exclude('The posting is marked closed.');
  if (terms(criteria.excluded_companies).includes(clean(job?.company))) exclude('Employer excluded by the supplied preferences.');
  const desiredTitles = terms(criteria.title_terms);
  if (!desiredTitles.length) exclude('No target title terms configured; screening remains disabled.');
  else if (!desiredTitles.some(term => includesTerm(title, term))) exclude('Title does not match configured role terms.');
  else reasons.push('Title matches a configured role term.');
  if (terms(criteria.excluded_title_terms).some(term => includesTerm(title, term))) exclude('Title matches an excluded role term.');
  const desiredLocations = terms(criteria.location_terms);
  const country = clean(job?.country);
  const countryCode = /^(us|usa|united states(?: of america)?)$/.test(country) ? 'us' : country;
  const allowedCountries = terms(criteria.country_codes);
  const explicitUS = countryCode === 'us' || (!country && /\b(?:united states|usa|u\.s\.|us remote|remote[ ,:/-]+us)\b/i.test(location));
  if (countryCode && allowedCountries.length && !allowedCountries.includes(countryCode)) {
    exclude('Posting country conflicts with the configured target countries.');
  }
  if (!countryCode && allowedCountries.length && !explicitUS) unknowns.push('Posting country is unavailable; confirm the location and permitted work country.');
  const regionMatch = desiredLocations.some(term => includesTerm(location, term) &&
    // Two-letter region codes such as CA / WA are ambiguous across countries.
    (!/^[a-z]{2}$/.test(term) || explicitUS));
  const remoteUS = criteria.allow_us_remote === true && job?.remote === true && explicitUS;
  if (regionMatch) reasons.push('Location matches a configured region.');
  else if (remoteUS) reasons.push('Feed explicitly identifies a US remote role.');
  else exclude('Location is outside configured regions or US-remote eligibility is unverified.');
  // Hard legal/security requirements are a hold for human review, not an inference about the person.
  const hardRestriction = /(?:\b(?:u\.?s\.?|united states)\s+citizen(?:ship)?\s+(?:is\s+)?required\b|\bmust\s+(?:be|hold|have|possess)\s+(?:an?\s+)?(?:active\s+)?(?:u\.?s\.?\s+citizen|(?:security|secret|top secret|ts\/sci)\s+clearance)|\b(?:active|current)\s+(?:(?:top\s+)?secret|ts\/sci|security)\s+clearance\s+(?:is\s+)?required\b)/i.test(description);
  if (hardRestriction) { exclude('Mandatory citizenship or security-clearance language requires independent confirmation.'); unknowns.push('Do not infer citizenship or clearance from residence, employer, or resume keywords.'); }
  if (/\b(?:itar|export control|u\.?s\.? person|sponsorship|work authori[sz]ation)\b/i.test(description)) unknowns.push('Work authorization / export-control conditions require review of the exact posting.');
  const now = profile?.now ? new Date(profile.now) : new Date();
  const published = job?.posted_at ? new Date(job.posted_at) : null;
  if (published && Number.isFinite(published.getTime())) {
    const age = (now - published) / 86400000;
    if (age < -1) exclude('The supplied publication date is in the future and needs verification.');
    else if (Number.isFinite(criteria.recency_days) && criteria.recency_days > 0 && age > criteria.recency_days) exclude('Publication is older than the configured recency window.');
    if (job.date_basis === 'last_published') unknowns.push('Publication timestamp may be a repost; it is not necessarily the first posting date.');
  } else unknowns.push('Publication date is unavailable; update and collection dates do not establish recency.');
  const minSalary = criteria.min_base_salary;
  const salary = job?.salary;
  const salaryExempt = terms(criteria.salary_floor_exempt_companies).includes(clean(job?.company));
  if (salaryExempt) unknowns.push('User-configured salary-floor exception; review compensation.');
  if (!salaryExempt && Number.isFinite(minSalary) && minSalary > 0) {
    if (salary && salary.currency === 'USD' && ['year', 'yearly', 'annual', 'annually', 'per-year'].includes(salary.interval) && Number.isFinite(salary.min) && Number.isFinite(salary.max)) {
      if (salary.max < minSalary) exclude('Published annual USD salary maximum is below the supplied floor.');
      else if (salary.min < minSalary) unknowns.push('Salary range spans the target; an actual offer at or above the floor is not guaranteed.');
      else reasons.push('Published annual USD salary range meets the supplied floor.');
    } else unknowns.push('Comparable annual USD base salary is unavailable; equity is not treated as base salary.');
  }
  const jobTokens = tokens(`${title}\n${description}`);
  const evidence = excerpts(resume).map(e => ({...e, overlap: [...tokens(e.text)].filter(t => jobTokens.has(t)).sort()}))
    .filter(e => e.overlap.length > 0).sort((a, b) => b.overlap.length - a.overlap.length || a.id.localeCompare(b.id)).slice(0, 6);
  const resumeTokens = tokens(resume);
  const score = Math.round(100 * [...jobTokens].filter(t => resumeTokens.has(t)).length / Math.max(1, jobTokens.size));
  if (!resume.trim() || !evidence.length) exclude('No source resume excerpts overlap with the posting; manual screening is required.');
  unknowns.push('Keyword overlap is not qualification verification. Required experience, seniority, compensation, and posting availability need human review.');
  return {eligible, score, score_label: 'Lexical overlap, not a hiring probability', reasons, evidence, unknowns, duplicate};
}
