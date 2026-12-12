import csv, json, unicodedata
from pathlib import Path
from metrics import report
ROOT = Path(__file__).resolve().parent

def normalize(text):
    return ''.join(c for c in unicodedata.normalize('NFKD', text.casefold().replace('đ','d')) if not unicodedata.combining(c))
def predict(text):
    text = normalize(text)
    for label,terms in [('refund',['refund','return item','hoan tien','tra hang']),('account',['password','login','email','mat khau','dang nhap','tai khoan'])]:
        if any(term in text for term in terms): return label
    return 'delivery'
def load_data():
    with (ROOT/'data/tickets.csv').open(encoding='utf-8',newline='') as source:
        return list(csv.DictReader(source))
def evaluate(rows,predicted,name):
    output=ROOT/'reports';output.mkdir(exist_ok=True)
    scores=report([r['label'] for r in rows],predicted)
    errors=[{**r,'predicted':p} for r,p in zip(rows,predicted) if r['label']!=p]
    (output/(name+'.json')).write_text(json.dumps(scores,indent=2),encoding='utf-8')
    (output/(name+'-errors.json')).write_text(json.dumps(errors,ensure_ascii=False,indent=2),encoding='utf-8')
    return scores
if __name__=='__main__':
    test=[r for r in load_data() if r['split']=='test']
    print(json.dumps(evaluate(test,[predict(r['text']) for r in test],'baseline'),indent=2))
