import copy,json,unittest,tempfile
from pathlib import Path
from career_crew.core import *
from career_crew.vendor.aihawk import read_resume,Plugin
from career_crew.llm import select_evidence

ROOT=Path(__file__).resolve().parents[1]
class EngineTests(unittest.TestCase):
    def setUp(self):self.b=json.loads((ROOT/'examples/demo.json').read_text());self.j=self.b['jobs'][0]
    def test_grounding_rejects_invented_claim(self):
        d=create_draft(self.b,self.j);d['claims'][0]['text']='Managed a million-person team'
        with self.assertRaises(ValueError):validate_draft(self.b,d)
    def test_approval_requires_review_and_edit_invalidates(self):
        d=create_draft(self.b,self.j)
        with self.assertRaises(ValueError):approve_draft(self.b,d)
        approved=approve_draft(self.b,review_draft(self.b,d))
        self.assertEqual(approved['status'],'approved')
        edited=update_draft(self.b,approved,approved['claims'],'Review visa requirement')
        self.assertEqual(edited['status'],'draft');self.assertIsNone(edited['approval'])
    def test_changed_input_invalidates(self):
        d=create_draft(self.b,self.j);self.b['resume_text']+='\nNew experience'
        with self.assertRaises(ValueError):approve_draft(self.b,dict(d,status='reviewed'))
    def test_duplicate_preserves_identity_query(self):
        self.assertTrue(compare(self.b,self.j)['duplicate'])
        self.assertEqual(canonical_url('https://jobs.ashbyhq.com/acme/123/application'),canonical_url('https://jobs.ashbyhq.com/acme/123'))
        self.assertNotEqual(canonical_url('https://example.com/jobs?pid=1'),canonical_url('https://example.com/jobs?pid=2'))
    def test_malformed_history_is_rejected(self):
        self.b['history']=[{'company':None}]
        with self.assertRaises(ValueError):validate_bundle(self.b)
    def test_malformed_job_is_rejected(self):
        self.b['jobs'][0]['location']=None
        with self.assertRaises(ValueError):validate_bundle(self.b)
    def test_html_escape_packet(self):
        self.j['title']='<script>alert(1)</script>'
        packet=render_packet(self.b,self.j,create_draft(self.b,self.j))
        self.assertNotIn('<script>',packet);self.assertIn('&lt;script&gt;',packet)
    def test_upstream_reader_and_plugin(self):
        with tempfile.TemporaryDirectory() as td:
            p=Path(td)/'resume.txt';p.write_text(self.b['resume_text'])
            self.assertEqual(read_resume(p),self.b['resume_text'])
        self.assertTrue(Plugin('ATS',('jobs.lever.co',)).matches('https://jobs.lever.co/demo/1'))
        self.assertFalse(Plugin('ATS',('jobs.lever.co',)).matches('https://jobs.lever.co.evil.example/1'))
    def test_llm_without_consent_never_sends(self):
        with self.assertRaises(ValueError):select_evidence(self.b,self.j)
    def test_no_submission_status(self):
        self.assertEqual(create_draft(self.b,self.j)['status'],'draft')
        self.assertTrue(all(compare(self.b,j)['live_status']=='unverified' for j in self.b['jobs']))
if __name__=='__main__':unittest.main()
