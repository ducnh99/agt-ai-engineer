import unittest
from baseline import load_data, predict
from metrics import report
class Contracts(unittest.TestCase):
    def test_groups_do_not_leak(self):
        rows=load_data();train=[r for r in rows if r['split']=='train'];test=[r for r in rows if r['split']=='test']
        self.assertEqual((len(train),len(test)),(54,18))
        self.assertFalse({r['group_id'] for r in train}&{r['group_id'] for r in test})
        self.assertEqual(len({r['id'] for r in rows}),len(rows))
    def test_refund_and_account(self):
        self.assertEqual(predict('Tôi muốn hoàn tiền'),'refund')
        self.assertEqual(predict('Reset my password'),'account')
    def test_metrics_count_missed_class(self):
        result=report(['refund','delivery'],['delivery','delivery'])
        self.assertEqual(result['per_class']['refund']['recall'],0)
        self.assertEqual(result['accuracy'],0.5)
if __name__=='__main__':unittest.main()
