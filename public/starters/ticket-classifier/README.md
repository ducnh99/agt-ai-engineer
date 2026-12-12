# Ticket classifier / Phân loại ticket

EN: Synthetic bilingual learning fixture, NOT a production benchmark. 54 training/18 test rows, grouped translation pairs kept in one split. Labels: refund, delivery, account. Label policy: a denied/negated refund alone is not a refund request; prefer the requested action. Tiny data intentionally contains errors for inspection.
VI: Dữ liệu song ngữ synthetic, KHÔNG là benchmark thật. Nhóm câu dịch cùng split. Policy gán label dựa trên action được yêu cầu, không chỉ có từ refund.

## Run / Chạy
Python 3.11+, dedicated virtual environment: python -m venv .venv. Activate it or invoke its interpreter explicitly.
1. python -m unittest discover -s tests -v
2. python baseline.py
3. python -m pip install -r requirements.txt
4. python train.py
5. python -m uvicorn api:app --port 8000
Open http://127.0.0.1:8000/docs and POST /classify with {"text":"Track my parcel"}.
Invalid/missing text should return 422. Baseline/model reports are in reports/. Exact model scores depend on runtime/dependencies. The 0.75 review threshold is illustrative, NOT calibrated or validated for production.

## Docker
Run train.py FIRST. Then docker build -t ticket-classifier . and docker run --rm -p 8080:8080 ticket-classifier.
Only package the trusted artifact you generated. Do not load arbitrary joblib/pickle uploads. Requirements ranges are learning defaults; lock the resolved environment for experiments/releases.

## Failures and next steps / Lỗi và bước tiếp
No model file: run train.py before API startup. Poor accuracy: inspect reports/*-errors.json and label policy; never fit on test to improve a reported test score. To tune, create a separate validation split.
API has NO real authentication, persistence, production rate limit or deployment configuration. Do not expose customer data or the starter directly as a public production service.
Expected deliverables: dataset manifest, rule/model comparison, per-class errors, reproducible artifact, API contract, deployment plan. No model/provider calls occur unless you deliberately add them.


## API integration checks / Kiểm thử API
After train.py, install optional test dependencies and run:
python -m pip install -r requirements-dev.txt
python integration_test.py
This verifies artifact startup, version/schema, review behavior and invalid-input responses. It does not establish a model-quality guarantee.
VI: Chạy train.py trước, cài requirements-dev.txt rồi chạy integration_test.py. Các test kiểm tra API contract; không thay việc đánh giá model trên dữ liệu thật.
