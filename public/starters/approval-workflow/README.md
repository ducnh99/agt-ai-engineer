# Approval workflow / Workflow phê duyệt
Python3.11+, standard library. Synthetic order fixtures. NO model, payments, emails or external side effects. SQLite ledger is the sandbox action. Identity/role parameters are fixtures, not real authentication.

## Run
python -m unittest discover -s tests -v
python workflow.py demo
python workflow.py inspect
The demo creates workflow.sqlite3 in this directory. Repeat demo or restart the process: the ledger keeps ONE refund-demo-1 row. Existing executed operations do not need another approval.

## Failure drills
Tests verify missing approval, wrong role/tenant, changed approved payload, operation-ID collision behavior and crash before commit. Add tests for a real login boundary before any external integration.
VI: Approval gắn với payload hash; sửa amount làm approval cũ không dùng được. Replay cùng operation không ghi ledger lần hai. Lỗi trước commit rollback local state.

## Important boundary
The transaction is atomic only inside this SQLite database. It does NOT guarantee exactly-once refunds at an external provider. A real tool needs server-derived identity, permission/policy checks, payload/version approval, provider idempotency, reconciliation after ambiguous timeouts and audit retention. Do not put this fixture executor on a public endpoint or replace the local ledger with a payment call blindly.
Expected deliverable: state diagram, permission matrix, exact approval, replay/failure evidence and a sandbox integration plan.
