# Đánh giá lộ trình AI Engineer

Ngày rà soát: 2026-12-13. Phạm vi: nội dung và tính năng hiện có trong repository; không đánh giá năng lực của người học bằng việc đánh dấu đã đọc.

## Kết luận

Lộ trình 9 giai đoạn, 71 bài hiện có độ phủ nền tảng hợp lý cho hướng **Applied AI Engineer**: hiểu model, lập trình dịch vụ, xây ML/DL nhỏ, tích hợp LLM/RAG/agent và hiểu cách đưa hệ thống vào vận hành. Đây là chương trình tự học nền tảng, **chưa đủ bằng việc đọc xong để khẳng định sẵn sàng đi làm**. Chưa phải chương trình chuyên sâu cho ML Research, training foundation models hoặc vận hành distributed GPU systems.

Đã có starter end-to-end và interactive labs để ghép kiến thức, chạy tests và đọc kết quả mẫu. Khoảng thiếu lớn nhất còn lại là **dữ liệu thật được phép sử dụng, đo lường trên sản phẩm và vận hành deployment thực tế**. Fixture nhỏ giúp học cơ chế, chưa thay kinh nghiệm xử lý lỗi trong môi trường doanh nghiệp.

## Độ phủ theo năng lực

| Mảng | Hiện có | Mức cần hoàn thiện bằng thực hành |
|---|---|---|
| AI/data/math | AI/ML/DL, probability/vector, loss/gradient, leakage, metrics, problem framing | Bài số và phân tích dataset; linear algebra, statistics, optimization mới ở mức nhập môn |
| Python/backend | Syntax, collections, functions, files/exceptions, 2 bài OOP, composition/DI/Protocol, async, SQL, FastAPI/SSE | Project package nhiều modules, tests cho interfaces và failure paths, debugging thực tế |
| Machine Learning | NumPy/pandas, regression, classification, trees/ensembles, pipelines/CV, clustering/PCA, calibration, artifacts/drift | Dataset thật có noise, label policy, group/time splits, error analysis và serving model đã train |
| Deep Learning | Tensors/shapes/devices, autograd, training loop, validation/regularization, architectures/transfer, save/load/inference | Train và so thí nghiệm trên dataset thực; checkpoint/restore, profiling và tài nguyên thực |
| LLM/RAG | APIs, prompt/context, schemas/tools, multimodal, adaptation; ingest/retrieval/rerank/grounding/ACL/eval | Corpus nhiều định dạng/ngôn ngữ, version/deletion, adversarial cases và đánh giá end-to-end |
| Agents | Workflows, state machines, tools/MCP, approval, checkpoint/replay, generative UI | Một workflow có durable storage và side effects thật trong sandbox; không chỉ fixture |
| Cloud/System Design | Compute/storage/network, IAM/secrets, capacity/latency, cache/queue/consistency, scaling, IaC/recovery | Deploy trên một provider, đo chi phí/tải, IAM denied cases và restore drill |
| Docker/CI/CD/Production | Docker lesson, CI workflow thật, testing/evals, tracing, queues, security/cost, incident/rollback | Remote CI run, artifact promotion, migrations, canary, incident exercise và observability thực |

Số lượng bài không tương đương độ thành thạo. Hiện chưa có automatic grading, verified project completion hoặc đánh giá năng lực thực tế; progress lưu bài đã đọc cùng các mốc thực hành/link artifact tự cập nhật, tách riêng; không tự chứng nhận kết quả.

## Ba project đã có starter, cần người học mở rộng thành sản phẩm

### 1. Ticket classifier từ dữ liệu đến API

- Dataset có label policy, tiếng Việt/Anh, duplicates, missing values và classes mất cân bằng; loại PII và làm rõ quyền sử dụng.
- So rules/majority baseline với TF-IDF + logistic regression và một model phù hợp khác; split theo thread/customer/time khi cần.
- Lưu fitted preprocessing + model + labels; tạo FastAPI inference, validation, review threshold và tests.
- Đóng gói Docker, chạy CI, ghi report per-class precision/recall, coverage, latency và lỗi điển hình. Không đặt một ngưỡng chất lượng tùy tiện cho mọi dataset.
- Bằng chứng: repository/notebook tái lập, dataset manifest, experiment report, API demo, failure cases. Không chỉ ảnh chụp accuracy.

### 2. Knowledge assistant có quyền và vòng đời tài liệu

- Corpus policy/manual nhiều định dạng, câu hỏi exact ID/paraphrase/không có câu trả lời và hai ngôn ngữ.
- Parse/chunk/index có provenance và version; tenant/ACL trước context; update/delete và cache invalidation rõ.
- So lexical/dense/hybrid; đo retrieval riêng với grounding/citations; SSE có cancel/interrupted/error.
- Deploy một môi trường có SQL/object storage, telemetry, budgets và scripted smoke. Dùng dữ liệu tổng hợp/an toàn khi chưa có corpus được phép.
- Bằng chứng: query–relevance set, source mapping, unauthorized/deleted-source tests, trace mẫu, quality/cost report.

### 3. Agent có approval và replay an toàn

- Đọc đơn/shipment trong sandbox, tạo proposal, yêu cầu người duyệt đúng payload rồi mới thực hiện action được cấp quyền.
- Durable state, operation IDs, payload-version binding, limits và reconciliation; test crash sau side effect trước checkpoint/ack.
- Chấm trajectory theo task outcome và quyền, không chỉ câu trả lời nghe hợp lý.
- Bằng chứng: state diagram, permission matrix, replay/failure tests, trace và demo user sửa/reject proposal.

## Ưu tiên tính năng cho website

| Ưu tiên | Tính năng | Giá trị và phạm vi |
|---|---|---|
| P1 | Project tracks với starter repository/notebook, dataset mẫu và expected behavior | Học viên ghép kiến thức thành sản phẩm; acceptance dựa trên chạy được và xử lý failure, không phải quiz |
| P1 | Worked examples trực quan | Input → các bước xử lý → output; xem sai/đúng side-by-side cho streaming, leakage, retrieval, permission và model errors |
| P1 | Mini labs tương tác | Threshold/confusion matrix, vector similarity, train/validation curves, latency/cost budget; dùng số giả định được ghi rõ |
| P1 | Tìm nội dung toàn bộ bài và glossary song ngữ | Hiện tìm kiếm chủ yếu theo title/tags; cần tìm theo concepts và định nghĩa có ngữ cảnh, giữ terms tiếng Anh |
| P2 | Lab progress riêng với read progress | Lưu local artifact links/kết quả lab do người học cung cấp; không gọi đó là chứng nhận năng lực nếu chưa kiểm thực thi |
| P2 | Export/download ví dụ và project bundles | Đúng filenames, environment/dependencies, data fixtures, commands, expected output và troubleshoot |
| P2 | Cloud lab cho một provider | Deploy minimal app, IAM/cost controls, monitoring và teardown; bắt đầu một cloud, chưa cần multi-cloud/Kubernetes |
| P2 | Python playground có giới hạn | Core Python có thể dùng browser runtime; PyTorch/cloud labs nên dùng notebook/runtime riêng. Không chạy arbitrary code trên Next server |
| P3 | AI tutor bám đúng nội dung bài | Trích nguồn section, giải thích theo prerequisite và hỏi lại khi thiếu dữ liệu; thêm sau retrieval/evals, không dùng để che nội dung sơ sài |

Đã triển khai P1/P2 khả thi ngay: 4 project tracks với ZIP/code/dataset/tests, 5 labs tương tác, search toàn bộ nội dung, glossary 36 thuật ngữ, mốc practice/link artifact local và backup, 51 code bundles, cloud runbook và browser Python playground. Các worked examples được bổ sung bằng tương tác trực quan và report baseline/model/retrieval đã chạy. Cloud lab mới có code local và hướng dẫn, chưa deploy. AI tutor chưa triển khai vì cần provider, nguồn grounding/evals và ngân sách thực tế. Không khôi phục ghi chú, thời lượng hoặc learner quiz.

## Không cần đưa vào lõi ngay

- Training LLM từ đầu, distributed training, CUDA kernels, RL/RLHF chuyên sâu: nhánh theo chuyên môn.
- Kubernetes, service mesh, multi-region, multi-cloud: sau một deployment đơn giản đã có số đo và nhu cầu vận hành.
- Học mọi cloud service hoặc framework agent: ưu tiên một stack hoàn chỉnh, hiểu interfaces và tradeoffs.

## Giới hạn xác minh

- Build và lint thành công; 19 Node tests và 18 Python starter/integration tests đạt. Đã kiểm 196 routes song ngữ, SEO/HTML của 142 trang bài học và sitemap 188 URL công khai. Nội dung mới được kiểm cấu trúc song ngữ/source IDs/thứ tự prerequisites; 14 ví dụ Python mới đã kiểm cú pháp.
- Đã chạy 5 ví dụ stdlib mới: OOP state, injected retriever, threshold counts, best epoch và capacity estimate. Starter ticket classifier đã chạy TF-IDF/logistic regression, lưu/tải artifact và API contract. Các ví dụ bài học riêng cần pandas/PyTorch vẫn chưa được thực thi toàn bộ; không coi chúng là production-tested.
- CI YAML được parse và kiểm contract với bài học; npm ci dry-run đạt. Workflow được thêm vào repository, chưa push/chạy trên GitHub. Không tự deploy, tạo cloud resource, tải pretrained weights hoặc gọi API có phí.
- Python playground đã chạy order totals và OOP trên browser; đã kiểm tiến độ project qua reload, search không dấu và extreme threshold. ML reference run dùng 18 ticket synthetic; RAG evaluation chỉ 8 câu hỏi, không phải benchmark doanh nghiệp.
- Bản thân website vẫn là nền tảng học với dữ liệu tĩnh và local progress, không phải một backend AI production đã tích hợp toàn bộ các bài.

## Nguồn rà soát chính

- [Python Classes](https://docs.python.org/3/tutorial/classes.html)
- [scikit-learn Getting Started](https://scikit-learn.org/stable/getting_started.html), [Pipelines](https://scikit-learn.org/stable/modules/compose.html)
- [PyTorch Learn the Basics](https://docs.pytorch.org/tutorials/beginner/basics/intro.html)
- [AWS Well-Architected](https://docs.aws.amazon.com/wellarchitected/latest/framework/framework.html)
- [GitHub Actions](https://docs.github.com/en/actions/get-started/understand-github-actions)

Các nguồn dùng để đối chiếu khái niệm và năng lực kỹ thuật; không được hiểu như một chuẩn chứng nhận tuyển dụng hoặc bảo đảm việc làm.

## Rà soát chiều sâu theo phản hồi người học

Rà soát bản trước cho thấy 47/71 bài dưới 350 từ giảng giải tiếng Anh, với nhiều bài ML/DL chỉ hơn 200 từ. Con số dùng để phát hiện vùng cần đọc lại, không làm tiêu chuẩn chất lượng. Đã bổ sung 71/71 bài ở cả hai locale: theo dấu runtime và data, tính toán cụ thể, diễn giải output, failure boundaries và tình huống sản phẩm riêng cho từng chủ đề. Các bài ngắn có thêm worked cases để người học thực sự đi qua dữ liệu và quyết định. Không khẳng định một lần sửa đã biến lộ trình thành chương trình chứng nhận năng lực.

Reader hiện đọc dọc toàn bộ, không còn slide/section selector hoặc ẩn chương. Các ví dụ/code và hình vector, network, partitions, confusion matrix, object ownership, request/RAG/approval flows được đặt trong nội dung liên quan. Danh sách bài dùng cards responsive; controls/focus dùng xanh lá primary. Tests/build chỉ xác minh kỹ thuật, không thay review kiến thức của người có chuyên môn.
