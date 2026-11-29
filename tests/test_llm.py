import io,json,unittest
from unittest.mock import patch
from pathlib import Path
from career_crew.llm import select_evidence
from career_crew.core import evidence

class LLMTests(unittest.TestCase):
    def setUp(self):
        self.bundle=json.loads((Path(__file__).resolve().parents[1]/'examples/demo.json').read_text())
    def response(self,ids):
        return io.BytesIO(json.dumps({'choices':[{'message':{'content':json.dumps({'evidence_ids':ids})}}]}).encode())
    @patch.dict('os.environ',{'CAREER_LLM_KEY':'synthetic-key','CAREER_LLM_MODEL':'test-model'})
    def test_valid_ids_return_only_verbatim_source(self):
        ev=evidence(self.bundle['resume_text'])
        with patch('career_crew.llm.urlopen',return_value=self.response([ev[0]['id']])) as call:
            claims=select_evidence(self.bundle,self.bundle['jobs'][0],True)
        self.assertEqual(claims,[{'evidence_id':ev[0]['id'],'text':ev[0]['text']}])
        self.assertEqual(call.call_count,1)
    @patch.dict('os.environ',{'CAREER_LLM_KEY':'synthetic-key','CAREER_LLM_MODEL':'test-model'})
    def test_unknown_id_is_rejected(self):
        with patch('career_crew.llm.urlopen',return_value=self.response(['E99999'])):
            with self.assertRaises(ValueError):select_evidence(self.bundle,self.bundle['jobs'][0],True)
    def test_no_consent_never_opens_network(self):
        with patch('career_crew.llm.urlopen') as call:
            with self.assertRaises(ValueError):select_evidence(self.bundle,self.bundle['jobs'][0],False)
        call.assert_not_called()
if __name__=='__main__':unittest.main()
