# Local verification / Kiểm chứng local

Python 3.13.2; NumPy 2.5.5; scikit-learn 1.10.0; FastAPI 0.168.0 (Windows x64).

Executed baseline.py, train.py and 3 API integration checks successfully. See sample-results/ for the captured reports.

The held-out set has only 18 synthetic tickets. A perfect score here does not demonstrate robustness on real customer data. Requirements intentionally resolve compatible versions; dependency/OS changes may affect results. Tune using a separate validation set, never this test set.

VI: Kết quả mẫu được chạy trên 18 ticket synthetic, không chứng minh chất lượng production. Đánh giá lại trên dữ liệu thật được phép sử dụng, giữ test set độc lập và phân tích lỗi theo nhóm.
