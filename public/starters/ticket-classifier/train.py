import json
from pathlib import Path
import joblib
from sklearn.pipeline import make_pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from baseline import ROOT, load_data, evaluate

def train():
    rows=load_data(); train=[r for r in rows if r['split']=='train'];test=[r for r in rows if r['split']=='test']
    if {r['group_id'] for r in train} & {r['group_id'] for r in test}: raise ValueError('Group leakage')
    pipeline=make_pipeline(TfidfVectorizer(ngram_range=(1,2)),LogisticRegression(max_iter=500,random_state=42))
    pipeline.fit([r['text'] for r in train],[r['label'] for r in train])
    scores=evaluate(test,pipeline.predict([r['text'] for r in test]).tolist(),'model')
    target=ROOT/'models';target.mkdir(exist_ok=True)
    joblib.dump(pipeline,target/'ticket.joblib')
    (target/'manifest.json').write_text(json.dumps({'version':'synthetic-v1','labels':pipeline.classes_.tolist(),'train_rows':len(train),'test_rows':len(test),'synthetic':True},indent=2),encoding='utf-8')
    print(json.dumps(scores,indent=2))
if __name__=='__main__':train()
