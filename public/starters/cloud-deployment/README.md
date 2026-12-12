# Cloud deployment lab / Lab triển khai cloud
Start LOCAL with Python3.11+: python -m unittest discover -s tests -v, then python app.py.
Open http://127.0.0.1:8080/health. No account/key needed.
Docker optional: docker build -t ai-learning-cloud . then docker run --rm -p 8080:8080 ai-learning-cloud.
This minimal WSGI service teaches container/deployment boundaries, NOT a production AI API or production WSGI server recommendation. It handles no customer data and performs no inference.
Read CLOUD_RUNBOOK.md BEFORE any cloud step. Resources can cost money; nothing in this archive provisions them automatically.
VI: Chạy local trước. Service trả health/version/request_id, không có AI giả lập. Cloud runbook do bạn chủ động làm; website không tạo tài nguyên hoặc thu billing key.
