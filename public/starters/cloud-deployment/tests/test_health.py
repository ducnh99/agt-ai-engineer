import json,unittest
from app import application
class Health(unittest.TestCase):
    def call(self,path):
        response={}
        def start(status,headers):response.update(status=status,headers=dict(headers))
        body=b''.join(application({'PATH_INFO':path},start))
        return response,json.loads(body)
    def test_health_contract(self):
        response,body=self.call('/health')
        self.assertEqual(response['status'],'200 OK');self.assertEqual(body['status'],'ok')
        self.assertIn('request_id',body);self.assertEqual(response['headers']['Cache-Control'],'no-store')
    def test_missing(self):self.assertEqual(self.call('/unknown')[0]['status'],'404 Not Found')
if __name__=='__main__':unittest.main()
