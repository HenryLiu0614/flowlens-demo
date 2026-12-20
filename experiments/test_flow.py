import unittest
from engine import TESTS,graph,prepare,CASES,read
from report import summary

class FlowTests(unittest.TestCase):
    def test_expected_rules(self):
        for title,q,m,c in TESTS:
            with self.subTest(title=title):
                g=graph(q)
                self.assertEqual(g['missing'],m)
                self.assertEqual(g['matches'],[c] if c else [])
    def test_only_one_variable(self):
        for _,q,*_ in TESTS:
            a,b,c=prepare(q)['prompts']
            self.assertTrue(b.startswith(a))
            self.assertTrue(c.startswith(b))
    def test_unseen(self):
        base='直管壓降，水冷卻，內徑 8 mm，流量 5 L/min，長度 '
        self.assertEqual(graph(base+'12 m')['matches'],['C3'])
        self.assertFalse(graph(base+'13 m')['matches'])
        self.assertFalse(graph(base+'12 m，流量 7 L/min')['matches'])
    def test_knowledge(self):
        self.assertEqual(len(CASES),5)
        self.assertFalse(graph('什麼是內徑')['needs'])
    def test_replay(self):
        rows=read('results/sample.json')
        for r in rows:
            self.assertEqual(r['prompts'],prepare(r['q'])['prompts'])
        self.assertEqual(len(summary(rows)['stats']),3)

class LocalApiTests(unittest.TestCase):
    def test_ollama_request(self):
        import engine
        from unittest.mock import patch
        import json
        with patch.object(engine,'GGUF',None),patch.object(engine,'MODEL','qwen2.5:3b'),patch.object(engine,'build_opener') as op:
            op.return_value.open.return_value.__enter__.return_value.read.return_value=b'{"response":"ok","done_reason":"stop"}'
            self.assertEqual(engine.generate('test'),('ok','stop'))
            req=op.return_value.open.call_args[0][0]
            self.assertEqual(req.full_url,'http://127.0.0.1:11434/api/generate')
            self.assertEqual(json.loads(req.data)['options']['temperature'],0)
if __name__=='__main__':unittest.main()
