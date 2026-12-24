import unittest
from unittest.mock import patch
from fastapi.testclient import TestClient
from api.analyze import app

client = TestClient(app)


class Checks(unittest.TestCase):
    def test_empty(self):
        self.assertEqual(client.post('/api/analyze', json={}).status_code, 422)

    def score(self,text):
        return client.post('/api/analyze',json={'text':text}).json()

    def test_labels(self):
        for text,label in [('invoice payment issue','Billing'),('my password expired','Identity'),('api timeout again','Platform'),('slack webhook','Integrations')]:
            result=self.score(text)
            self.assertEqual(result['team'],label)
            self.assertAlmostEqual(sum(result['scores'].values()),1,places=3)

    def test_unknown(self):
        self.assertEqual(self.score('hello world')['team'],'Unassigned')

    def test_urgent(self):
        result=self.score('outage for all users')
        self.assertTrue(result['urgent'] and result['review'])

    def test_weak(self):
        self.assertTrue(self.score('invoice')['review'])
