import test from 'node:test';
import assert from 'node:assert/strict';
import {discoverBoards, plainText, canonicalJobUrl, jobIdentity, MAX_RESPONSE_BYTES} from '../../cloud/discovery.mjs';
const now = new Date('2026-11-29T17:00:00Z');
const ashby = {provider:'ashby',board:'example',company:'Example'};
const rawAshby = {title:'Software Engineer',location:'Seattle, WA',descriptionPlain:'Build software services and distributed platforms.',jobUrl:'https://jobs.ashbyhq.com/example/job-1',isListed:true,publishedAt:'2026-11-28T00:00:00Z',workplaceType:'Hybrid',isRemote:true,address:{postalAddress:{addressCountry:'USA'}}};
const response = data => new Response(JSON.stringify(data), {headers:{'content-type':'application/json'}});

test('Ashby maps explicit listings, provenance, salary and hybrid accurately', async () => {
  const job = {...rawAshby,compensation:{summaryComponents:[{compensationType:'EquityPercentage',minValue:1,maxValue:2},{compensationType:'Salary',minValue:180000,maxValue:220000,currencyCode:'USD',interval:'1 YEAR'}]}};
  const calls=[];
  const result=await discoverBoards([ashby],{now,fetchImpl:async (url,options)=>{calls.push([url,options]);return response({jobs:[job,{...job,isListed:false}]});}});
  assert.equal(result.jobs.length,1); const x=result.jobs[0];
  assert.equal(x.id,'ashby:example:job-1'); assert.equal(x.fetched_at,now.toISOString());
  assert.equal(x.date_basis,'last_published');assert.equal(x.updated_at,null);assert.equal(x.remote,false);
  assert.deepEqual(x.salary,{min:180000,max:220000,currency:'USD',interval:'year',summary:''});
  assert.equal(calls[0][0],'https://api.ashbyhq.com/posting-api/job-board/example?includeCompensation=true');
  assert.equal(calls[0][1].redirect,'error');assert.equal(calls[0][1].method,'GET');
});
test('Unlisted jobs, wrong-board URLs, credentials and hostile source URLs never normalize',async()=>{
  const urls=['https://evil.test/example/job-1','https://jobs.ashbyhq.com/other/job-1','https://user:pass@jobs.ashbyhq.com/example/job-1','http://jobs.ashbyhq.com/example/job-1','https://jobs.ashbyhq.com:444/example/job-1'];
  const r=await discoverBoards([ashby],{now,fetchImpl:async()=>response({jobs:urls.map(jobUrl=>({...rawAshby,jobUrl}))})});
  assert.equal(r.jobs.length,0);
});
test('Greenhouse update is not publication; HTML is normalized and prospect pools omitted',async()=>{
  const r=await discoverBoards([{provider:'greenhouse',board:'example',company:'Example'}],{now,fetchImpl:async()=>response({jobs:[{id:123,internal_job_id:99,title:'Engineer',location:{name:'New York'},content:'&lt;p&gt;Build &amp;amp; test&lt;/p&gt;&lt;script&gt;steal()&lt;/script&gt;',updated_at:'2026-11-28T10:00:00Z',absolute_url:'https://evil.test/phish'},{id:124,internal_job_id:null,title:'Talent pool',content:'Join us'}]})});
  assert.equal(r.jobs.length,1);const j=r.jobs[0];assert.equal(j.posted_at,null);assert.equal(j.date_basis,null);assert.ok(j.updated_at);
  assert.equal(j.url,'https://job-boards.greenhouse.io/example/jobs/123');assert.equal(j.description,'Build & test');
});
test('Lever includes requirement lists, annual salary and explicitly US remote status',async()=>{
  const r=await discoverBoards([{provider:'lever',board:'example',company:'Example'}],{now,fetchImpl:async()=>response([{id:'one',text:'Software Engineer',categories:{location:'Remote',allLocations:['Remote']},country:'US',workplaceType:'remote',descriptionPlain:'Build services.',lists:[{text:'Requirements',content:'<ul><li>Python software experience.</li></ul>'}],salaryRange:{min:160000,max:190000,currency:'USD',interval:'year'},createdAt:Date.now()}])});
  const j=r.jobs[0];assert.equal(j.remote,true);assert.equal(j.country,'US');assert.match(j.description,/Python software experience/);assert.equal(j.posted_at,null);assert.equal(j.salary.min,160000);
});
test('Lever pagination retrieves later postings and remains bounded',async()=>{
  const calls=[];
  const r=await discoverBoards([{provider:'lever',board:'example',company:'Example'}],{now,fetchImpl:async url=>{calls.push(url);return response(calls.length===1?Array.from({length:100},(_,i)=>({id:String(i),text:'Engineer',descriptionPlain:'Software systems work.'})):[{id:'late',text:'Engineer',descriptionPlain:'Software systems work.'}]);}});
  assert.equal(r.jobs.length,101);assert.match(calls[1],/skip=100$/);
});
test('A board failure does not hide other valid boards',async()=>{
  const r=await discoverBoards([ashby,{...ashby,board:'broken'}],{now,fetchImpl:async url=>url.includes('/broken?')?new Response('private error secret',{status:500}):response({jobs:[rawAshby]})});
  assert.equal(r.jobs.length,1);assert.deepEqual(r.errors,[{provider:'ashby',board:'broken',code:'feed_http_error'}]);assert.ok(!JSON.stringify(r).includes('private error secret'));
});
test('Configuration cannot inject arbitrary hosts, traversal, queries or credentials',async()=>{
  let calls=0;const boards=['../admin','x?url=http://127.0.0.1','https://evil.test','user@host','a/b'].map(board=>({...ashby,board}));
  const r=await discoverBoards(boards,{now,fetchImpl:async()=>{calls++;return response({jobs:[]});}});
  assert.equal(calls,0);assert.equal(r.errors.length,5);
});
test('Unsupported provider rejects only that board and never performs network I/O',async()=>{
  let called=false;const r=await discoverBoards([{provider:'workday',board:'example',company:'Example'}],{fetchImpl:async()=>{called=true;}});assert.equal(called,false);assert.equal(r.errors[0].code,'invalid_board');
});
test('Non-JSON and wrong response schemas remain failures, not a successful empty scan',async()=>{
  for(const responseFactory of [()=>new Response('<html>signin</html>'),()=>response({error:'no jobs'})]){
    const r=await discoverBoards([ashby],{fetchImpl:async()=>responseFactory()});assert.equal(r.jobs.length,0);assert.ok(r.errors[0]);
  }
});
test('Response body limit applies even without Content-Length',async()=>{
  const r=await discoverBoards([ashby],{fetchImpl:async()=>new Response('x'.repeat(MAX_RESPONSE_BYTES+1))});assert.equal(r.errors[0].code,'feed_too_large');
});
test('Content-Length and unexpected redirects are refused before parsing',async()=>{
  const a=await discoverBoards([ashby],{fetchImpl:async()=>new Response('{}',{headers:{'content-length':String(MAX_RESPONSE_BYTES+1)}})});assert.equal(a.errors[0].code,'feed_too_large');
  const b=await discoverBoards([ashby],{fetchImpl:async()=>({ok:true,redirected:true})});assert.equal(b.errors[0].code,'feed_http_error');
});
test('Abort failures yield safe metadata',async()=>{
  const r=await discoverBoards([ashby],{fetchImpl:async()=>{const e=new Error('secret request');e.name='AbortError';throw e;}});assert.equal(r.errors[0].code,'feed_timeout');
});
test('Deduplication and global result limit retain recent dates and expose truncation',async()=>{
  const r=await discoverBoards([ashby,ashby],{now,maxJobs:1,fetchImpl:async()=>response({jobs:[rawAshby,{...rawAshby,jobUrl:'https://jobs.ashbyhq.com/example/new',publishedAt:'2026-11-29T00:00:00Z'}]})});assert.equal(r.jobs.length,1);assert.equal(r.jobs[0].source_id,'new');assert.equal(r.errors[0].code,'result_limit');
});
test('Pure helpers normalize ATS identity without dropping non-tracking requisition queries',()=>{
  assert.equal(canonicalJobUrl('https://boards.greenhouse.io/example/jobs/12/application?utm_source=x'),'https://job-boards.greenhouse.io/example/jobs/12');
  assert.equal(canonicalJobUrl('https://example.test/jobs?id=1&utm_source=x'),'https://example.test/jobs?id=1');
  assert.equal(canonicalJobUrl('javascript:alert(1)'),'');
  assert.equal(jobIdentity({source:'ashby',source_board:'Example',source_id:'x'}),'ashby:example:x');
  assert.equal(plainText('&amp;lt;p&amp;gt;One&amp;lt;/p&amp;gt;<style>bad</style>Two'),'One\nTwo');
});
test('Top-level budgets reject invalid input',async()=>{
  await assert.rejects(discoverBoards(Array(31).fill(ashby)),/30/);await assert.rejects(discoverBoards([],{maxJobs:0}),/maxJobs/);
});

test('Global budget is shared across boards instead of favoring the largest employer',async()=>{
 const boards=[ashby,{...ashby,board:'second',company:'Second'}];
 const r=await discoverBoards(boards,{now,maxJobs:2,fetchImpl:async url=>response({jobs:url.includes('/second?')?[{...rawAshby,jobUrl:'https://jobs.ashbyhq.com/second/one'}]:Array.from({length:50},(_,i)=>({...rawAshby,jobUrl:'https://jobs.ashbyhq.com/example/job-'+i}))})});
 assert.deepEqual(r.jobs.map(j=>j.company),['Example','Second']);assert.ok(r.errors.some(e=>e.code==='result_limit'));
});

test('Large feeds below the16MB ceiling load serially and text truncation is explicit',async()=>{
 let active=0,peak=0;
 const r=await discoverBoards([ashby,{...ashby,board:'second'}],{now,maxJobs:2,fetchImpl:async url=>{
  active++;peak=Math.max(peak,active);await new Promise(resolve=>setTimeout(resolve,1));active--;
  return response({padding:'x'.repeat(4_100_000),jobs:[{...rawAshby,jobUrl:url.includes('/second?')?'https://jobs.ashbyhq.com/second/one':rawAshby.jobUrl,descriptionPlain:'Requirements '.repeat(2000)}]});
 }});
 assert.equal(peak,1);assert.equal(r.jobs.length,2);assert.equal(r.errors.length,0);assert.ok(r.jobs.every(j=>j.description.length===12000&&j.description_truncated));
});
test('Incremental retention preserves fair later-board access and flags omissions',async()=>{
 const boards=['first','second','third'].map(board=>({...ashby,board,company:board}));
 const r=await discoverBoards(boards,{now,maxJobs:5,fetchImpl:async url=>{
  const board=new URL(url).pathname.split('/').at(-1);
  return response({jobs:Array.from({length:20},(_,i)=>({...rawAshby,jobUrl:`https://jobs.ashbyhq.com/${board}/job-${i}`}))});
 }});
 assert.deepEqual(r.jobs.map(j=>j.company),['first','second','third','first','second']);assert.ok(r.errors.some(e=>e.code==='result_limit'));
});
