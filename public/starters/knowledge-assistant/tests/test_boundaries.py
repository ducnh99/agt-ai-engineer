import unittest
from rag import retrieve,answer
class Boundaries(unittest.TestCase):
    def test_current_refund(self):
        ids=[r['id'] for r in retrieve('refund policy')]
        self.assertIn('A-refund-v2',ids);self.assertNotIn('A-refund-v1',ids);self.assertNotIn('B-secret-v1',ids)
    def test_hr_denied_and_allowed(self):
        self.assertEqual(retrieve('salary confidential'),[])
        self.assertEqual(retrieve('salary',groups=('hr',))[0]['id'],'A-salary-v1')
    def test_deleted_and_other_tenant(self):
        self.assertEqual(retrieve('E104'),[])
        self.assertEqual(retrieve('tenantb secret'),[])
    def test_missing_evidence(self):
        self.assertEqual(answer('unrelated zebra')['status'],'insufficient_evidence')
    def test_vietnamese_diacritics(self):
        self.assertEqual(retrieve('hoàn tiền')[0]['id'],'A-refund-v2')
if __name__=='__main__':unittest.main()
