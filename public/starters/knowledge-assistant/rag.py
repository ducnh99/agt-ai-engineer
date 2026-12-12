import argparse, json, re, sqlite3, unicodedata
from pathlib import Path
ROOT=Path(__file__).resolve().parent

def terms(text):
    normalized=''.join(c for c in unicodedata.normalize('NFKD',text.casefold().replace('đ','d')) if not unicodedata.combining(c))
    return set(re.findall(r'\w+',normalized))
def connect(db_path=':memory:',rebuild=False):
    connection=sqlite3.connect(db_path)
    connection.row_factory=sqlite3.Row
    connection.execute('CREATE TABLE IF NOT EXISTS documents (id TEXT PRIMARY KEY, tenant TEXT, group_name TEXT, version INTEGER, active INTEGER, deleted INTEGER, text TEXT)')
    if rebuild:connection.execute('DELETE FROM documents')
    if connection.execute('SELECT COUNT(*) FROM documents').fetchone()[0]==0:
        for doc in json.loads((ROOT/'data/documents.json').read_text(encoding='utf-8')):
            connection.execute('INSERT INTO documents VALUES (?,?,?,?,?,?,?)',(doc['id'],doc['tenant'],doc['group'],doc['version'],int(doc['active']),int(doc['deleted']),doc['text']))
    connection.commit()
    return connection
def retrieve(query,tenant='A',groups=('public',),db_path=':memory:',rebuild=False):
    if not groups:return []
    connection=connect(db_path,rebuild)
    try:
        placeholders=','.join('?' for _ in groups)
        sql='SELECT * FROM documents WHERE tenant=? AND active=1 AND deleted=0 AND group_name IN ('+placeholders+')'
        candidates=[dict(row) for row in connection.execute(sql,(tenant,*groups))]
        query_terms=terms(query)
        for row in candidates:row['score']=len(query_terms & terms(row['text']))
        return sorted([r for r in candidates if r['score']>0],key=lambda r:(-r['score'],r['id']))[:3]
    finally:connection.close()
def answer(query,**scope):
    evidence=retrieve(query,**scope)
    if not evidence:return {'status':'insufficient_evidence','answer':None,'sources':[]}
    return {'status':'evidence_found','answer_kind':'extractive_baseline','answer':evidence[0]['text'],'sources':[{'id':r['id'],'version':r['version'],'text':r['text']} for r in evidence]}
if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--query',required=True);parser.add_argument('--generate',action='store_true');parser.add_argument('--rebuild',action='store_true')
    args=parser.parse_args()
    result=answer(args.query,tenant='A',groups=('public',),db_path=str(ROOT/'knowledge.sqlite3'),rebuild=args.rebuild)
    if args.generate and result['sources']:
        from generate import generate
        result=generate(args.query,result['sources'])
    print(json.dumps(result,ensure_ascii=False,indent=2))
