"""Transparent evidence matching. Scores are lexical coverage, not AI probabilities."""
import html
import hashlib
import json
import re
from datetime import datetime, timezone
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode
from .vendor.aihawk import Plugin

PLUGINS = [Plugin('Greenhouse', ('boards.greenhouse.io', 'job-boards.greenhouse.io')), Plugin('Lever', ('jobs.lever.co',)), Plugin('Ashby', ('jobs.ashbyhq.com',)), Plugin('Workday', ('myworkdayjobs.com',))]
STOP = set('the and with that this from have will your our for you are can all work experience required requirements preferred years year ability knowledge skills strong using including role team company position must should minimum qualifications'.split())

def tokens(text):
    return {x for x in re.findall(r'[a-z][a-z0-9+#.\-]*|[가-힣]{2,}', str(text).lower()) if len(x) > 1 and x not in STOP}

def canonical_url(url):
    p = urlsplit(str(url))
    if p.scheme not in ('http', 'https') or not p.hostname or p.username or p.password:
        return ''
    query = [(k, v) for k, v in parse_qsl(p.query) if not k.lower().startswith('utm_') and k.lower() not in ('ref','source','trackingid')]
    path = p.path.rstrip('/')
    host = p.hostname.lower()
    if host in ('jobs.ashbyhq.com','jobs.lever.co','jobs.eu.lever.co','boards.greenhouse.io','job-boards.greenhouse.io') or host.endswith('.myworkdayjobs.com'):
        path = re.sub(r'/(?:application|apply|applyManually)$', '', path)
    return urlunsplit((p.scheme.lower(), p.netloc.lower(), path, urlencode(sorted(query)), ''))

def key(job):
    return canonical_url(job.get('url','')) or str(job.get('id','')) or (job.get('company','') + '|' + job.get('title','')).lower()

def evidence(resume):
    lines = [re.sub(r'\s+', ' ', s).strip(' •\t-') for s in resume.splitlines()]
    lines = list(dict.fromkeys(x for x in lines if len(x) >= 45 and len(x.split()) >= 7 and not x.isupper() and '@' not in x and not re.search(r'https?://',x) and ' | ' not in x))
    return [{'id':'E' + str(i+1), 'text':s} for i,s in enumerate(lines)]

def validate_bundle(bundle):
    if not isinstance(bundle, dict) or not isinstance(bundle.get('resume_text'), str) or len(bundle['resume_text'].strip()) < 50:
        raise ValueError('이력서 텍스트가 50자 이상 필요합니다.')
    if not isinstance(bundle.get('jobs'), list) or len(bundle['jobs']) > 1000:
        raise ValueError('공고 목록은 최대 1,000개입니다.')
    ids = set()
    for j in bundle['jobs']:
        if not isinstance(j, dict) or not all(isinstance(j.get(k), str) and j[k].strip() for k in ('id','title','company','description')):
            raise ValueError('각 공고에 id, title, company, description이 필요합니다.')
        if j['id'] in ids:
            raise ValueError('공고 id가 중복됩니다.')
        ids.add(j['id'])
        for field in ('url','location','posted_at','checked_at','live_status'):
            if field in j and not isinstance(j[field],str):
                raise ValueError(field+'는 문자열이어야 합니다.')
        if j.get('live_status','unverified') not in ('open','closed','unverified'):
            raise ValueError('잘못된 공고 상태입니다.')
        if j.get('url') and not canonical_url(j['url']):
            raise ValueError('공고 주소는 http 또는 https URL이어야 합니다.')
        if 'requirements' in j and (not isinstance(j['requirements'], list) or not all(isinstance(x,str) for x in j['requirements'])):
            raise ValueError('requirements는 문자열 목록이어야 합니다.')
    if not isinstance(bundle.get('history',[]), list) or not all(isinstance(h,dict) for h in bundle.get('history',[])):
        raise ValueError('history는 지원 기록 목록이어야 합니다.')
    for h in bundle.get('history',[]):
        for field in ('id','url','company','title','status'):
            if field in h and not isinstance(h[field],str):
                raise ValueError('지원 기록 '+field+'는 문자열이어야 합니다.')
    if not isinstance(bundle.get('criteria',{}), dict):
        raise ValueError('criteria는 객체여야 합니다.')
    return bundle

def fingerprint(bundle):
    return hashlib.sha256(json.dumps(bundle, sort_keys=True, ensure_ascii=False).encode()).hexdigest()

def extract_requirements(job):
    if job.get('requirements'):
        return job['requirements']
    lines=[]
    for raw in job['description'].splitlines():
        text=raw.strip(' •-*\t')
        if len(text)<25 or 'http://' in text or 'https://' in text:
            continue
        if re.match(r'^(?:employer|linkedin|source|checked|snapshot|posted|title|company|location|salary|status|직무|회사|출처|확인)\s*[:：]',text,re.I):
            continue
        if len(text)>650:
            lines.extend(x.strip() for x in re.split(r'(?<=[.!?])\s+',text) if len(x.strip())>25)
        else:
            lines.append(text)
    explicit=[x for x in lines if re.search(r'\b(?:experience|proficiency|knowledge|familiar|bachelor|master|qualification|must|required|ability|years?|expertise)\b',x,re.I)]
    return (explicit or lines)[:12]

def compare(bundle, job):
    ev = evidence(bundle['resume_text'])
    jt = tokens(job['title'] + ' ' + job['description'])
    ranked = sorted([(len(tokens(e['text']) & jt), e) for e in ev], key=lambda x: -x[0])
    selected = [dict(e, overlap=sorted(tokens(e['text']) & jt)) for n,e in ranked if n > 0][:8]
    requirements = extract_requirements(job)
    checks = []
    for req in requirements:
        rt = tokens(req)
        candidates = sorted([(len(rt & tokens(e['text'])),e) for e in ev], key=lambda x:-x[0])
        best = candidates[0] if candidates else (0,None)
        checks.append({'requirement':req, 'evidence_id':best[1]['id'] if best[0] else None, 'status':'관련 근거 · 직접 확인 필요' if best[0] else '근거 없음 · 확인 필요'})
    rt = set().union(*(tokens(r) for r in requirements)) if requirements else jt
    all_rt = tokens(bundle['resume_text'])
    score = round(100 * len(rt & all_rt) / max(1,len(rt)))
    history = bundle.get('history',[])
    duplicate = [h for h in history if (canonical_url(job.get('url','')) and canonical_url(h.get('url','')) == canonical_url(job.get('url',''))) or (h.get('id') and h['id'] == job['id'])]
    company_history = [h for h in history if h.get('company','').lower() == job['company'].lower()]
    plugin = next((p for p in PLUGINS if p.matches(job.get('url',''))),None)
    now = datetime.now(timezone.utc).date()
    try:
        age = (now - datetime.fromisoformat(job.get('posted_at','')[:10]).date()).days
    except (ValueError,TypeError):
        age = None
    status = '이전 기록 확인' if duplicate else '제외 · 마감' if job.get('live_status') == 'closed' else '검토 후보' if score >= 25 else '추가 확인'
    return {'job':job,'score':score,'score_label':'요건 단어 일치율 · 적합 확률 아님','status':status,'evidence':selected,'requirements':checks,'requirements_kind':'explicit' if job.get('requirements') else 'extracted','duplicate':duplicate,'company_history_count':len(company_history),'ats':plugin.name if plugin else '직접 확인','live_status':job.get('live_status','unverified'),'age_days':age,'unknowns':['취업 자격·연봉·지역·최신 공고 상태는 원문과 사용자 확인이 필요합니다.'],'criteria':bundle.get('criteria',{})}

def create_draft(bundle, job):
    result = compare(bundle,job)
    claims = [{'evidence_id':e['id'],'text':e['text']} for e in result['evidence'][:6]]
    if not claims:
        raise ValueError('공고와 연결할 이력서 근거가 없습니다. 원문을 확인해 주세요.')
    return {'job_id':job['id'],'version':1,'status':'draft','claims':claims,'notes':'','source_fingerprint':fingerprint(bundle),'approval':None}

def validate_draft(bundle, draft):
    if not isinstance(draft,dict) or not isinstance(draft.get('claims'),list) or not draft['claims']:
        raise ValueError('근거 문장이 필요합니다.')
    sources = {e['id']:e['text'] for e in evidence(bundle['resume_text'])}
    for c in draft['claims']:
        if not isinstance(c,dict) or sources.get(c.get('evidence_id')) != c.get('text'):
            raise ValueError('경력 문장이 원본 근거와 일치하지 않습니다. 원문 그대로 선택해 주세요.')
    if draft.get('source_fingerprint') != fingerprint(bundle):
        raise ValueError('원본 자료가 변경되었습니다. 초안을 다시 생성해 주세요.')
    return True

def update_draft(bundle, draft, claims, notes):
    updated = dict(draft, claims=claims,notes=str(notes)[:10000],status='draft',approval=None,version=draft['version']+1)
    validate_draft(bundle,updated)
    return updated

def review_draft(bundle,draft):
    validate_draft(bundle,draft)
    return dict(draft,status='reviewed',approval=None)

def approve_draft(bundle,draft):
    validate_draft(bundle,draft)
    if draft['status'] != 'reviewed':
        raise ValueError('먼저 검토 완료를 눌러 주세요.')
    digest=hashlib.sha256(json.dumps(draft['claims'],sort_keys=True).encode()).hexdigest()
    return dict(draft,status='approved',approval={'version':draft['version'],'claims_sha256':digest,'at':datetime.now(timezone.utc).isoformat()})

def render_draft(bundle, job, draft):
    validate_draft(bundle,draft)
    return '\n'.join(['Application preparation — ' + job['company'] + ' / ' + job['title'], 'Review status: ' + draft['status'], '', 'Selected experience (verbatim from resume):'] + ['• '+c['text'] for c in draft['claims']] + ['', 'Source: '+bundle.get('resume_source','User supplied resume'), '', 'This is an experience selection worksheet, not a completed resume. Final application questions require review.'])


def render_packet(bundle, job, draft):
    """Printable packet; career claims and resume are escaped, exact source text."""
    validate_draft(bundle,draft)
    esc=lambda v: html.escape(str(v),quote=True)
    claims=''.join('<li>'+esc(c['text'])+' <small>['+esc(c['evidence_id'])+']</small></li>' for c in draft['claims'])
    requirements=compare(bundle,job)['requirements']
    questions=''.join('<li>'+esc(r['requirement'])+' — '+esc(r['status'])+'</li>' for r in requirements)
    return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Application review packet</title><style>body{font:14px/1.6 system-ui;max-width:800px;margin:40px auto;padding:20px;color:#173a37}h1{font-size:26px}pre{white-space:pre-wrap;font:inherit}small{color:#627565}.page{break-before:page}li{margin:12px 0}.note{border:1px solid #cfd9d1;padding:14px}@media print{body{margin:0;padding:0}a{color:inherit}}</style><h1>'+esc(job['company'])+' · '+esc(job['title'])+'</h1><p class="note">DRAFT / Review packet — '+esc(draft['status'])+'. No application submitted. Selected highlights are copied verbatim from the supplied resume. Review before using.</p><h2>Relevant experience</h2><ul>'+claims+'</ul><h2 class="page">Original resume</h2><p><small>Source: '+esc(bundle.get('resume_source','User supplied'))+' | '+esc(bundle.get('resume_status','Unverified'))+'</small></p><pre>'+esc(bundle['resume_text'])+'</pre><h2 class="page">Private review checklist</h2><p>This section is for the candidate, not the employer. Keyword overlap does not establish qualification.</p><ul>'+questions+'</ul></html>'
