import unittest
from unittest.mock import patch
from fastapi.testclient import TestClient
from api.analyze import app

client = TestClient(app)


class Checks(unittest.TestCase):
    def test_empty(self):
        self.assertEqual(client.post('/api/analyze', json={}).status_code, 422)

    def ask(self, query, extra=""):
        return client.post('/api/analyze', json=dict(question=query, extra=extra)).json()

    def test_ranking(self):
        for query, source in [('activation approval',1), ('renew training',2), ('external export approval',3), ('keep export files',4), ('protocol amendment',5), ('resolve queries',6)]:
            self.assertEqual(self.ask(query)['hits'][0]['id'], source)

    def test_isolation(self):
        self.assertIn('Orchid', self.ask('Orchid','Orchid starts Friday')['answer'])
        self.assertFalse(self.ask('Orchid')['hits'])

    @patch.dict('os.environ',LOCAL_RAG='1')
    @patch('api.analyze.httpx.post')
    def test_citations(self, post):
        for ref, mode in [(99,'Extractive'), (2,'Local AI')]:
            post.return_value.raise_for_status.return_value.json.return_value={'response':'{"answer":"Renew annually [%s]"}'%ref}
            self.assertIn(mode,self.ask('renew training')['mode'])

    def test_large(self):
        self.assertEqual(client.post('/api/analyze',json={'question':'x'*401}).status_code,422)
