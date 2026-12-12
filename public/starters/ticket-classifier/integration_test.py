"""Optional integration checks: install requirements-dev.txt and run train.py first."""
import unittest
from fastapi.testclient import TestClient
from api import app

class InferenceContract(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client_context=TestClient(app)
        cls.client=cls.client_context.__enter__()
    @classmethod
    def tearDownClass(cls):cls.client_context.__exit__(None,None,None)
    def test_health_version(self):
        response=self.client.get('/health')
        self.assertEqual(response.status_code,200)
        self.assertEqual(response.json()['version'],'synthetic-v1')
    def test_predictions_are_bound_to_artifact(self):
        for text in ['Track my parcel','Please refund order A01','Quen mat khau']:
            response=self.client.post('/classify',json={'text':text})
            self.assertEqual(response.status_code,200)
            body=response.json()
            self.assertIn(body['category'],['refund','delivery','account'])
            self.assertGreaterEqual(body['score'],0)
            self.assertLessEqual(body['score'],1)
            self.assertEqual(body['needs_review'],body['score']<.75)
            self.assertFalse(body['score_is_calibrated'])
            self.assertEqual(body['model_version'],'synthetic-v1')
    def test_input_validation(self):
        for body in [{},{'text':''},{'text':'a'*2001},{'text':42}]:
            self.assertEqual(self.client.post('/classify',json=body).status_code,422)

if __name__=='__main__':unittest.main(verbosity=2)
