# Knowledge assistant / Trợ lý tài liệu
Python 3.11+, standard library only for the extractive baseline. Fixtures are synthetic. NO real user authentication; CLI tenant A/public is a trusted-scope fixture, not authorization a browser may choose.
VI: Baseline trả trích đoạn evidence, không giả vờ đã dùng LLM. Tenant/group/version/deleted được lọc trước khi tạo context.

## Run
python -m unittest discover -s tests -v
python rag.py --query "refund policy"
python rag.py --query "salary confidential"
python evaluate.py
First CLI query creates knowledge.sqlite3. After editing documents.json, use --rebuild. Tests/evaluation use isolated in-memory databases.

## Expected behavior
refund policy can include multiple authorized relevant candidates, but excludes A-refund-v1 and tenant B. Salary is unavailable to public scope. E104 is deleted. reports/retrieval.json separates mean Recall@3 from false positives on no-answer queries.
Ranking is simple lexical term overlap, NOT vector search or semantic similarity. Common words can create false positives; inspect the report rather than assuming every retrieved source supports a claim.

## Optional real generation (deliberate, may cost money)
Set OPENAI_API_KEY and an OPENAI_MODEL available to your account, then:
python rag.py --query "refund policy" --generate
Only authorized synthetic evidence is sent. Incomplete/refusal/HTTP failures are not success. Output is a DRAFT requiring grounding review; the adapter does not prove semantic citation support. No key is needed otherwise. Never put credentials into browser code, repository files or tickets.

## Extend
Add dense/hybrid retrieval and compare the SAME queries. Version sources and publish active index state deliberately. Replace the fixture scope with authenticated server context BEFORE exposing any API. Test ACL revocation, deletion, stale caches, injection documents, and partial upstream failure. Keep original file/page provenance for real PDF pipelines.
