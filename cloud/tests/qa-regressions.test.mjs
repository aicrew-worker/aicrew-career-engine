import test from 'node:test';
import assert from 'node:assert/strict';
import {discoverBoards,MAX_RESPONSE_BYTES} from '../discovery.mjs';
import {evaluateJob} from '../matching.mjs';
const now='2026-11-29T17:00:00.000Z';
const profile={now,resume_text:'Led product engineering teams developing reliable payment systems across multiple regions.',criteria:{title_terms:['product'],location_terms:['CA','WA'],allow_us_remote:true,recency_days:7,min_base_salary:180000}};
const job={id:'lever:fiction:one',source_id:'one',company:'Fiction Corp',title:'Product Lead',url:'https://jobs.lever.co/fiction/one',location:'Seattle, WA',country:'US',description:'Lead product engineering teams developing reliable payment systems.',posted_at:now};
test('QA: explicit foreign country cannot satisfy ambiguous US state terms',()=>{
  for(const [location,country] of [['Toronto, ON, CA','CA'],['Perth, WA','AU']]){
    assert.equal(evaluateJob(profile,{...job,location,country}).eligible,false,location);
  }
});
test('QA: US remote is not worldwide remote or foreign remote',()=>{
  assert.equal(evaluateJob(profile,{...job,location:'Remote',country:'US',remote:true}).eligible,true);
  for(const country of ['','CA','GB']) assert.equal(evaluateJob(profile,{...job,location:'Remote',country,remote:true}).eligible,false);
});
test('QA: seven-day age uses full timestamp and unknown salary stays unknown',()=>{
  const exact={...job,posted_at:'2026-11-22T17:00:00.000Z'};
  assert.equal(evaluateJob(profile,exact).eligible,true);
  assert.equal(evaluateJob(profile,{...exact,posted_at:'2026-11-22T16:59:59.999Z'}).eligible,false);
  const result=evaluateJob(profile,{...job,posted_at:null,updated_at:now,salary:{min:200000,max:250000,currency:'CAD',interval:'year'}});
  assert.match(result.unknowns.join(' '),/Publication date is unavailable/);
  assert.match(result.unknowns.join(' '),/Comparable annual USD base salary is unavailable/);
});
test('QA: salary max below floor excludes; crossing floor is not guaranteed',()=>{
  assert.equal(evaluateJob(profile,{...job,salary:{min:130000,max:179999,currency:'USD',interval:'year'}}).eligible,false);
  const result=evaluateJob(profile,{...job,salary:{min:150000,max:220000,currency:'USD',interval:'year'}});
  assert.equal(result.eligible,true);assert.match(result.unknowns.join(' '),/not guaranteed/);
});
test('QA: duplicate ATS apply URL and tracking variants hold for history',()=>{
  const result=evaluateJob(profile,job,[{company:'Fiction Corp',url:job.url+'/apply?utm_source=mail'}]);
  assert.equal(result.duplicate,true);assert.equal(result.eligible,false);
});
test('QA: evidence is exact resume text and no skills inferred',()=>{
  const result=evaluateJob(profile,job);assert.ok(result.evidence.length);
  for(const evidence of result.evidence) assert.ok(profile.resume_text.includes(evidence.text));
  assert.match(result.score_label,/not a hiring probability/);
});
test('QA: foreign URLs from ATS are dropped; malformed boards never fetch',async()=>{
  let fetched=0;
  const result=await discoverBoards([{provider:'ashby',board:'fiction',company:'Fiction Corp'},{provider:'ashby',board:'../private',company:'Fiction Corp'}],{now,fetchImpl:async(url,options)=>{
    fetched++;assert.equal(new URL(url).hostname,'api.ashbyhq.com');assert.equal(options.redirect,'error');assert.ok(options.signal);
    return Response.json({jobs:[{isListed:true,title:'Product Lead',jobUrl:'https://evil.example/fiction/one',descriptionPlain:'Product role'}]});
  }});
  assert.equal(fetched,1);assert.equal(result.jobs.length,0);assert.equal(result.errors[0].code,'invalid_board');
});
test('QA: size bound and isolated failed source produce sanitized errors',async()=>{
  const result=await discoverBoards([{provider:'greenhouse',board:'large',company:'Large'},{provider:'lever',board:'fine',company:'Fine'}],{now,fetchImpl:async url=>url.includes('greenhouse')?new Response('secret-upstream-body',{headers:{'Content-Length':String(MAX_RESPONSE_BYTES+1)}}):Response.json([{id:'one',text:'Product Lead',descriptionPlain:'Product engineering role',categories:{location:'Seattle, WA'}}])});
  assert.equal(result.jobs.length,1);assert.equal(result.errors[0].code,'feed_too_large');assert.ok(!JSON.stringify(result.errors).includes('secret'));
});
