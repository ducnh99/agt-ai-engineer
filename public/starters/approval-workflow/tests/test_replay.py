import unittest,json
from workflow import connect,propose,approve,execute
class Replay(unittest.TestCase):
    def setUp(self):self.db=connect(':memory:');propose(self.db,'op1','O-1',100000)
    def tearDown(self):self.db.close()
    def test_requires_approval(self):
        with self.assertRaises(ValueError):execute(self.db,'op1')
    def test_replay_once(self):
        approve(self.db,'op1');self.assertEqual(execute(self.db,'op1'),'executed');self.assertEqual(execute(self.db,'op1'),'already_executed')
        self.assertEqual(self.db.execute('SELECT COUNT(*) FROM ledger').fetchone()[0],1)
    def test_payload_tamper(self):
        approve(self.db,'op1')
        with self.db:self.db.execute('UPDATE operations SET payload=? WHERE id=?',(json.dumps({'order_id':'O-1','amount':150000,'currency':'VND'}),'op1'))
        with self.assertRaises(ValueError):execute(self.db,'op1')
    def test_wrong_tenant_and_role(self):
        with self.assertRaises(PermissionError):propose(self.db,'op2','O-2',1000,tenant='A')
        with self.assertRaises(PermissionError):approve(self.db,'op1',role='viewer')
        approve(self.db,'op1')
        with self.assertRaises(PermissionError):execute(self.db,'op1',tenant='B')
    def test_crash_rolls_back(self):
        approve(self.db,'op1')
        with self.assertRaises(RuntimeError):execute(self.db,'op1',simulate_crash=True)
        self.assertEqual(self.db.execute('SELECT COUNT(*) FROM ledger').fetchone()[0],0)
        self.assertEqual(execute(self.db,'op1'),'executed')
if __name__=='__main__':unittest.main()
