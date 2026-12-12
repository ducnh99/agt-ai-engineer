import json
from rag import ROOT,retrieve

def evaluate():
    cases=json.loads((ROOT/'data/queries.json').read_text(encoding='utf-8'))
    recalls=[];false_positives=0;no_answer=0;details=[]
    for case in cases:
        found=[r['id'] for r in retrieve(case['query'])];expected=set(case['relevant'])
        if expected:recalls.append(len(expected & set(found))/len(expected))
        else:
            no_answer+=1;false_positives+=bool(found)
        details.append({**case,'retrieved':found})
    report={'synthetic_fixture':True,'mean_recall_at_3':sum(recalls)/len(recalls),'no_answer_cases':no_answer,'no_answer_false_positives':false_positives,'cases':details}
    target=ROOT/'reports';target.mkdir(exist_ok=True)
    (target/'retrieval.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
    print(json.dumps(report,indent=2))
if __name__=='__main__':evaluate()
