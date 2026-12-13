# Performance — 2026-12-13

Đo hai bản production trên cùng máy, cùng nội dung và cấu hình môi trường. Đơn vị trong bảng là KiB (1024 bytes); dung lượng chưa nén HTTP.

| Thành phần | Trước | Sau | Giảm |
| --- | ---: | ---: | ---: |
| Search HTML | 408.4 | 34.5 | 91.6% |
| Search RSC | 380.5 | 18.9 | 95.0% |
| Overview HTML | 60.4 | 56.1 | 7.1% |
| public/social/en.png | 74.8 | 61.6 | 17.6% |
| public/social/vi.png | 74.4 | 61.6 | 17.1% |

## Thay đổi

- Search tải index của ngôn ngữ đang dùng khi bắt đầu nhập truy vấn. Không nhúng toàn bộ nội dung tìm kiếm vào HTML/RSC; corpus vẫn đầy đủ. Lần tìm đầu cần tải JSON, các lần sau tái sử dụng trong bộ nhớ và HTTP cache. Có timeout, thông báo lỗi và nút thử lại.
- Tên asset search chứa SHA-256 rút gọn và được cache immutable một năm. Sửa nội dung tạo URL mới qua prebuild. Không áp dụng cache dài cho HTML hoặc URL ảnh có thể thay đổi.
- Store tiến độ dùng catalog IDs/milestones nhỏ thay vì kéo toàn bộ nội dung project vào bundle dùng chung. Giữ localStorage key, IDs và định dạng backup.
- Props lộ trình chỉ gửi bản dịch của ngôn ngữ hiện tại.
- Tài nguyên, thống kê thực hành, search/glossary, lab và Python playground tách module theo nhu cầu. Nội dung bài học và code render trên server; chỉ nút sao chép cần hydrate.
- Danh sách bài học, giai đoạn và kết quả tìm kiếm prefetch khi hover/focus, giảm tải trước hàng loạt route chỉ vì chúng xuất hiện trong viewport.
- Hai PNG social được nén lossless; script so sánh toàn bộ decoded RGBA pixels trước khi ghi. Apple icon đã nhỏ hơn kết quả encode nên giữ nguyên. SVG flags/icon không cần chuyển sang raster. Giữ PNG cho ảnh social.

## Đo lại

```bash
yarn images:optimize
yarn build
yarn perf:report
yarn start
# Terminal khác:
yarn perf:check
node scripts/smoke.mjs
node scripts/seo-smoke.mjs
```

Snapshot: [before.json](docs/performance/before.json), [after.json](docs/performance/after.json). Script report đếm JS có script src trực tiếp trong HTML của trình duyệt hiện đại, loại nomodule. Phần này giảm ở Overview từ 562.1 xuống 516.7 KiB; không phải tổng mọi chunk được hydrate, preload hoặc tải động sau đó. Brotli quality 5 chỉ là ước lượng nén offline. Chưa đo Lighthouse/Core Web Vitals hoặc độ trễ mạng trên Vercel; cần đo lại sau deploy.

Kiểm chứng: lint, production build 243 static entries, 23 Node tests; HTTP 196 localized routes và 5 invalid routes; SEO 142 bài học song ngữ, sitemap và social images. Browser kiểm tra search EN/VI, copy code, resource filter, điều hướng profile/project và lab threshold. CI dùng Yarn phù hợp yarn.lock hiện tại.
