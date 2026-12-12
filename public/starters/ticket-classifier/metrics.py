LABELS = ['refund', 'delivery', 'account']
def report(actual, predicted):
    rows = {}
    for label in LABELS:
        tp = sum(a == label and p == label for a,p in zip(actual,predicted))
        fp = sum(a != label and p == label for a,p in zip(actual,predicted))
        fn = sum(a == label and p != label for a,p in zip(actual,predicted))
        precision = tp / (tp+fp) if tp+fp else 0
        recall = tp / (tp+fn) if tp+fn else 0
        rows[label] = {'precision':precision,'recall':recall,'f1':2*precision*recall/(precision+recall) if precision+recall else 0,'support':sum(a==label for a in actual),'tp':tp,'fp':fp,'fn':fn}
    return {'synthetic_fixture':True,'test_rows':len(actual),'accuracy':sum(a==p for a,p in zip(actual,predicted))/len(actual) if actual else 0,'macro_f1':sum(v['f1'] for v in rows.values())/len(LABELS),'per_class':rows}
