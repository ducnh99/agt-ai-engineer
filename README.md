# AI Engineer

Website tự học AI Engineering qua bài giải thích và tình huống ứng dụng. JavaScript, Next.js 16.5.1 App Router, React 19.3.1, Tailwind CSS 4, React Compiler, Cache Components và Partial Prefetching theo cấu hình create-next-app. Chưa tích hợp Go.

## Chạy dự án

Yêu cầu Node.js >= 20.9 và Yarn 1.22.22 (Corepack). Dự án sử dụng yarn.lock.

```bash
yarn install --frozen-lockfile
yarn dev
```

Mở http://localhost:3000. Trang gốc chuyển đến `/en` (mặc định); tiếng Việt tại `/vi`. Toàn bộ giao diện dùng font Inter, được self-host bằng next/font.

```bash
yarn lint
yarn test
yarn build
yarn start
```

## Lộ trình

9 giai đoạn, 71 bài (7 / 15 / 7 / 6 / 7 / 7 / 6 / 7 / 9): nền tảng AI, Python/OOP/backend, Machine Learning, Deep Learning, LLM, RAG, Agents, Cloud/System Design và Production/CI-CD. Bài học trình bày trực tiếp cơ chế, các quyết định kỹ thuật và tình huống ứng dụng ở cả tiếng Việt và tiếng Anh. Không có thời lượng, ghi chú cá nhân, checklist học tập hay quiz trên trang bài học.

## Cấu trúc và nội dung

- `src/data/curriculum.json`: toàn bộ giai đoạn và 71 bài song ngữ; sửa tại đây để mở rộng.
- `src/data/lesson-content.json`: nội dung giải thích đầy đủ của 71 bài song ngữ và tình huống sử dụng; code chỉ xuất hiện trong tình huống cần triển khai.
- `src/data/sources.json`: 68 nguồn đã đối chiếu ngày 2026-12-12, gồm docs chính thức, khóa học và bài kỹ thuật; nguồn được gom cuối bài.
- `src/data/originals.json`: bản lưu nội dung HTML trước đây; không còn hiển thị trên trang bài học.
- `src/lib/curriculum.js`: dữ liệu tĩnh được cache bằng `use cache` và `cacheLife('days')`; thay nội dung cần build lại.
- `src/lib/progress-store.js`: external store dùng `useSyncExternalStore`, localStorage và storage event giữa các tab.
- `src/lib/backup.mjs`: xác thực bản sao lưu trước khi thay dữ liệu.
- `src/components/workspace.js`: giao diện học tập và các tương tác.
- `tests/backup.test.mjs`: kiểm tra dữ liệu sao lưu và các trường hợp lỗi.
- `scripts/smoke.mjs`: kiểm tra toàn bộ route trên máy chủ đang chạy.


## Route

- `/{locale}`: trang chủ giới thiệu.
- `/{locale}/roadmap`: redirect tương thích về Tổng quan; lộ trình và bộ lọc nằm trên trang Tổng quan.
- `/{locale}/phases/{phase}`: một giai đoạn.
- `/{locale}/phases/{phase}/lessons/{lesson}`: một bài học.
- `/{locale}/profile`: trang cá nhân, tiến độ học và sao lưu. Nút người dùng trên header mở trang này. Đặt lại tiến độ giữ nguyên ghi chú.
- `/{locale}/progress`: chuyển hướng tương thích sang trang cá nhân.
- `/{locale}/resources`: tài liệu chính thức.

Locale hợp lệ: `vi`, `en`. Chuyển ngôn ngữ giữ nguyên route bài học. ID bài độc lập với ngôn ngữ nên tiến độ và ghi chú dùng chung.

## Lưu dữ liệu

Key: `ai-engineer-progress-v1`. Lưu trạng thái đã đọc, bài học gần nhất và các mốc project/link artifact tự cập nhật. Field notes chỉ giữ tương thích backup cũ, không có giao diện ghi chú. Có thể đọc key cũ `ai_roadmap_completed_v1` / `ai_roadmap_notes_v1` khi ở cùng origin và chưa có dữ liệu mới.

Dữ liệu không gửi lên server và không đồng bộ tài khoản. `localhost` và `127.0.0.1`, các cổng, trình duyệt hoặc thiết bị khác nhau có kho dữ liệu riêng. Xóa dữ liệu website sẽ mất tiến độ; nên xuất JSON định kỳ. Nhập JSON thay toàn bộ dữ liệu hiện tại, giữ các ID hợp lệ, giới hạn file 1 MB và ghi chú 20.000 ký tự/bài. Nút Reset progress chỉ đặt lại hoàn thành và vị trí học; không xóa ghi chú. Khi trình duyệt chặn lưu, ứng dụng báo lỗi và vẫn cho xuất dữ liệu trong phiên.

## Kiểm tra route

Chạy `npm start` ở terminal riêng sau khi build, rồi:

```bash
node scripts/smoke.mjs
```

Không cần API key, cơ sở dữ liệu hoặc Go để chạy website. Không cấu hình static export vì Cache Components sử dụng Next.js runtime.

## Nội dung và xác minh

Bài học là nội dung giảng giải trực tiếp trong ứng dụng. Nguồn đối chiếu được gom trong mục References riêng ở cuối bộ đọc; người học không cần rời trang để đọc phần kiến thức. Các liên kết trong thư viện tài nguyên là tài liệu bổ sung.

Các phần code/contract gắn với bài học: ví dụ local, FastAPI/SSE, SQL/pgvector, tool executor, React UI, metrics và các tích hợp provider thật. Các ví dụ mới cần numpy/pandas/scikit-learn/PyTorch theo setup của bài; không tải weights hoặc train trên cloud khi mở website. Các ví dụ local nền tảng đã được kiểm tra; SSE client được kiểm tra với UTF-8 chia nhỏ và các trạng thái complete/error/interrupted. Không chạy paid provider APIs, PostgreSQL/pgvector hoặc Docker trong đợt kiểm tra này.

yarn test kiểm tra dữ liệu bài học, nguồn đối chiếu, tính tương thích của backup và reset tiến độ. Nội dung không được đánh giá bằng số mục hoặc số chữ trong giao diện.


Bài học hiển thị toàn bộ theo chiều dọc, với headings đánh số, khái niệm, cơ chế, worked examples, code và hình minh họa xen kẽ. Không còn carousel, next/previous sections, section select hoặc anchor rail. Thuật ngữ kỹ thuật giữ tiếng Anh với giải thích tiếng Việt. Các ID cũ giữ nguyên để bảo toàn tiến độ; tổng tiến độ được tính theo số bài hiện có. Code mẫu phân biệt fixture local với API thật; không gọi paid API trong build/tests.

## SEO và tên miền

- `.env.local`: `SITE_URL=http://localhost:3000` khi phát triển. Đổi thành origin HTTPS chính thức trước **build** production (không có subpath). `.env.example` là mẫu có thể commit; `.env.local` được bỏ qua bởi Git.
- `SEO_NOINDEX=true` cho staging trên hostname khác. Localhost và Vercel preview tự động noindex; public production dùng `SEO_NOINDEX=false`. Thay env cần build/deploy lại vì metadata và sitemap được prerender.
- `GOOGLE_SITE_VERIFICATION` tùy chọn chứa token Search Console. Chưa có token thì không xuất tag giả.
- Title/description theo route và locale, canonical tự tham chiếu, EN/VI/x-default alternates, Open Graph và Twitter large-image cards.
- `/sitemap.xml` chỉ có 188 URL công khai (home/resources/projects/labs/glossary, 9 phases, 71 lessons, 4 projects và 5 labs × 2 locales), không có redirect/progress/profile/search. Không gán lastmod bằng ngày build để tránh giả ngày cập nhật nội dung.
- `/robots.txt` chặn crawl trên local/preview. Production public cho crawl, có sitemap. Profile dùng noindex meta và không bị robots chặn, để crawler có thể đọc noindex.
- JSON-LD WebSite/WebPage/CollectionPage, Article + LearningResource, BreadcrumbList và ItemList phản ánh nội dung có thật. Không khai báo rating, author, chứng chỉ, dates hay SearchAction không có trong sản phẩm.
- Tất cả sections bài học được server-render trong HTML trước tương tác, không chỉ nằm trong RSC JSON. Bộ đọc dọc không ẩn sections và không cần JavaScript để đọc toàn bộ bài.
- Ảnh social có sẵn tại `public/social/en.png` và `vi.png`. Tạo lại bằng `node scripts/generate-social-images.mjs <đường-dẫn-Inter-static.ttf-hoặc-woff>`; source Inter chính thức https://github.com/rsms/inter/releases.
- Sau build/start: `node scripts/seo-smoke.mjs` kiểm tra metadata, toàn bộ nội dung bài, dữ liệu có cấu trúc, sitemap và ảnh chia sẻ. `yarn test` kiểm indexing config và escaping JSON-LD.
- Khi có domain thật: cấu hình env, build/deploy, xác minh Search Console và gửi URL sitemap. Việc submit/verify domain chưa được thực hiện khi chưa có domain/token.

## Mở rộng ML, Deep Learning và systems

OOP có hai bài riêng, đứng sau functions/files và trước framework/model integrations. Machine Learning và Deep Learning là hai giai đoạn riêng trước LLM. Cloud & System Design đứng trước release/production. Docker giữ URL cũ; CI/CD có bài và workflow `.github/workflows/ci.yml` thật (chưa push/chạy trên GitHub). Tiến độ cũ vẫn giữ theo lesson ID, phần trăm tính theo tổng bài mới.

Xem `CURRICULUM_REVIEW.md` để biết giới hạn của nội dung hiện có, các project cần hoàn thành và thứ tự ưu tiên phát triển tính năng học thực hành.

## Projects, labs, search và glossary

- /en/projects (hoặc /vi/projects): bốn starter ZIP với code, dữ liệu, tests và README: ticket classifier, knowledge assistant, approval workflow, cloud deployment. Mỗi project có route riêng, prerequisites liên kết bài học, mốc thực hành và link repository/report lưu local. Profile hiển thị tiến độ thực hành riêng. Backup bao gồm practice; reset bài đã đọc không xóa practice. Mỗi project có nút reset các mốc và xóa link riêng.
- /en/labs: năm lab tương tác: threshold/confusion matrix, vector/cosine, learning curves, capacity/cost và Python playground. Synthetic data/giá giả định được ghi rõ. Không tự train model trong các chart.
- /en/search: tìm toàn bộ prose của bài, project và thuật ngữ; hỗ trợ tiếng Việt không dấu và lọc loại kết quả. Trang search noindex và không vào sitemap.
- /en/glossary: 36 thuật ngữ giữ tên tiếng Anh, định nghĩa/ví dụ song ngữ và liên kết bài liên quan.
- 51 bài có code ZIP, gồm đúng filenames, setup và giải thích của từng ví dụ. Project ZIP kèm file list, size và SHA-256.

Nguồn: src/data/projects.json, labs.json, glossary.json; code starter tại public/starters/. Chạy yarn build:assets sau khi sửa nội dung; prebuild tự cập nhật public/downloads/, learning-assets.json và search-index.json. Không sửa trực tiếp các file generated. Không đưa credentials, dữ liệu khách hàng hoặc artifact riêng vào public/starters/ vì đây là thư mục public. ZIP bỏ qua runtime output, virtualenv, model, reports và .env. sample-results/ chứa report synthetic đã kiểm chứng, có chủ đích phát hành.

Python playground dùng module Web Worker riêng, Pyodide v314.0.8 từ jsDelivr; tải lần đầu khi Run, không tải khi chỉ mở bài. Main thread áp timeout 60 giây để tải và 10 giây thực thi, có Stop, terminate worker, chặn code quá 20.000 ký tự và giới hạn output 64 KB. Runtime mới mỗi lần chạy. Chỉ dùng standard library trong các preset; đây không phải môi trường PyTorch/Docker hay nơi lưu secret. Docs: https://pyodide.org/en/stable/usage/webworker.html.

Đã chạy 15 stdlib starter tests; ticket classifier đã chạy baseline, train, lưu/tải artifact và 3 API integration tests với Python 3.13.2, NumPy 2.5.5, scikit-learn 1.10.0, FastAPI 0.168.0. Sample reports trong ZIP chỉ có 18 ticket test synthetic; điểm cao không chứng minh chất lượng thực tế. Knowledge assistant đã chạy evaluation 8 câu hỏi; approval demo chạy lại vẫn có một ledger entry. CI chạy thêm các stdlib starter tests, chưa chạy remote CI hoặc deploy cloud.

Cloud lab cung cấp local health app/Dockerfile và runbook AWS App Runner cho account/region/IAM, health, logs, budget, rollback, cleanup. Chưa tạo tài nguyên cloud và chưa kiểm chứng container bằng Docker trong môi trường này. LLM generation adapter của knowledge assistant chỉ chạy khi người học chủ động bật --generate và cấu hình key; website/build/test không gọi paid model. AI tutor là phần tiếp theo cần provider, corpus/evals và budget, chưa giả lập như một tính năng đang hoạt động.

## Rà soát chiều sâu và reader v2

Toàn bộ 71 bài EN/VI có phần giảng giải mở rộng theo chủ đề: theo dấu thực thi, phép tính cụ thể, contract/failure boundaries và tình huống sản phẩm. Bổ sung worked cases cho các bài còn ngắn; không coi word count hoặc build thành công là chứng nhận chất lượng giáo trình. Hình vector, neural network, train/validation/test partitions, confusion matrix và các luồng request/RAG/approval được render ngay trong bài. Code hiển thị trực tiếp kèm setup và giải thích.

Reader không dùng carousel hay section selector. Danh sách bài dùng card responsive, giữ stable IDs/read progress. Các controls và focus state thống nhất xanh lá primary. Dự án vẫn viết JavaScript; typescript chỉ là peer dependency của ESLint/Next tooling. Giữ cấu hình Yarn của workspace và npm lock để workflow hiện tại có thể cài reproducibly.

## Hiệu năng

Xem [PERFORMANCE.md](PERFORMANCE.md) để đối chiếu số đo production, cách nén ảnh lossless và chạy kiểm tra lại. Dữ liệu search, manifest và progress catalog được tạo tự động qua `yarn build:assets` / `prebuild`.
