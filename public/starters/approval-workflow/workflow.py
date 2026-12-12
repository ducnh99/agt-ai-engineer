import argparse,hashlib,json,sqlite3
from pathlib import Path
ROOT=Path(__file__).resolve().parent

def fingerprint(payload):return hashlib.sha256(json.dumps(payload,sort_keys=True,separators=(',',':')).encode()).hexdigest()
def connect(path):
    db=sqlite3.connect(path);db.row_factory=sqlite3.Row
    db.executescript('CREATE TABLE IF NOT EXISTS operations(id TEXT PRIMARY KEY,tenant TEXT,payload TEXT,approved_hash TEXT,state TEXT); CREATE TABLE IF NOT EXISTS ledger(operation_id TEXT PRIMARY KEY,amount INTEGER);')
    return db
def propose(db,operation_id,order_id,amount,tenant='A'):
    order=next((o for o in json.loads((ROOT/'data/orders.json').read_text()) if o['id']==order_id and o['tenant']==tenant),None)
    if order is None:raise PermissionError('Unavailable order')
    if not isinstance(amount,int) or isinstance(amount,bool) or not 0<amount<=order['paid']:raise ValueError('Invalid amount')
    payload=json.dumps({'order_id':order_id,'amount':amount,'currency':'VND'},sort_keys=True)
    with db:
        prior=db.execute('SELECT * FROM operations WHERE id=?',(operation_id,)).fetchone()
        if prior and (prior['tenant']!=tenant or prior['payload']!=payload):raise ValueError('Operation identity collision')
        db.execute('INSERT OR IGNORE INTO operations VALUES (?,?,?,?,?)',(operation_id,tenant,payload,None,'awaiting_approval'))
def approve(db,operation_id,role='manager',tenant='A'):
    if role!='manager':raise PermissionError('Approver role required')
    with db:
        row=db.execute('SELECT * FROM operations WHERE id=? AND tenant=?',(operation_id,tenant)).fetchone()
        if not row or row['state']!='awaiting_approval':raise ValueError('Invalid approval state')
        db.execute('UPDATE operations SET approved_hash=?,state=? WHERE id=?',(fingerprint(json.loads(row['payload'])),'approved',operation_id))
def execute(db,operation_id,tenant='A',role='worker',simulate_crash=False):
    if role!='worker':raise PermissionError('Worker role required')
    # One database transaction atomically controls the LOCAL sandbox side effect.
    try:
        db.execute('BEGIN IMMEDIATE')
        row=db.execute('SELECT * FROM operations WHERE id=? AND tenant=?',(operation_id,tenant)).fetchone()
        if not row:raise PermissionError('Unavailable operation')
        payload=json.loads(row['payload'])
        if row['approved_hash']!=fingerprint(payload):raise ValueError('Payload no longer approved')
        if row['state']=='executed':db.commit();return 'already_executed'
        if row['state']!='approved':raise ValueError('Approval required')
        db.execute('INSERT INTO ledger VALUES (?,?)',(operation_id,payload['amount']))
        if simulate_crash:raise RuntimeError('Injected failure before commit')
        db.execute('UPDATE operations SET state=? WHERE id=?',('executed',operation_id))
        db.commit();return 'executed'
    except Exception:
        db.rollback();raise
if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('command',choices=['demo','inspect']);args=parser.parse_args()
    db=connect(ROOT/'workflow.sqlite3')
    try:
        if args.command=='demo':
            propose(db,'refund-demo-1','O-1',100000)
            row=db.execute('SELECT state FROM operations WHERE id=?',('refund-demo-1',)).fetchone()
            if row['state']=='awaiting_approval':approve(db,'refund-demo-1')
            print(execute(db,'refund-demo-1'));print(execute(db,'refund-demo-1'))
        print(json.dumps({'operations':[dict(r) for r in db.execute('SELECT * FROM operations')],'ledger':[dict(r) for r in db.execute('SELECT * FROM ledger')]},indent=2))
    finally:db.close()
