# AWS App Runner deployment runbook / Hướng dẫn triển khai
Official reference: https://docs.aws.amazon.com/apprunner/latest/dg/getting-started.html
Review current availability, limits and pricing in YOUR region. This is a manual, deliberately activated lab, not a free-cloud promise.

1. PLAN / KẾ HOẠCH
Choose a lab-only account/project scope, region, resource name, owner and spending budget. Set billing alerts before deployment. Do not use real customer data or provider AI keys. Record what will remain billable when the service is paused/deleted: registry images and logs may persist.

2. LOCAL ARTIFACT / ARTIFACT LOCAL
Run tests, build the Docker image, verify port8080 and /health=200 with version local-v1. Unknown paths must return404. Tag an image version; do not reuse mutable latest for rollback evidence. A production app should use an appropriate production server and authentication, not just this teaching WSGI server.

3. REGISTRY / KHO IMAGE
If proceeding, create ONE lab ECR repository in the intended account/region through the AWS console. Follow ECR's generated login/tag/push instructions for that repository. Verify the registry URL matches your account. Never paste credentials into the repository or website. App Runner needs only pull permissions for the selected image; its instance role should be absent/minimal because this health fixture accesses no cloud resources.

4. APP RUNNER / TẠO SERVICE
In App Runner create a service from the selected container image. Use manual deployment for this exercise. Select/review the scoped ECR access role, runtime port8080, a small supported capacity configuration and bounded scaling. Configure HTTP health check path /health. Set nonsecret APP_VERSION=lab-v1. App Runner's managed HTTPS domain is enough; do not buy/configure a custom domain for the lab. Creation can incur charges.

5. VERIFY / XÁC MINH
Wait for Running. Request /health through the service HTTPS endpoint, check version/request_id and inspect application/deployment logs. Verify no secrets or private payloads are logged. Record actual deployment timing and settings, not invented throughput. Check the scale cap and billing alert. This does not validate production SSE/proxy behavior; test the real streaming service separately when extending it.

6. RELEASE & RECOVERY / PHÁT HÀNH VÀ PHỤC HỒI
Build/tag another image, deploy deliberately and verify APP_VERSION/health. Keep the previous image identity. Redeploy the previous reviewed image/config to exercise rollback. There is no database here; later production data services require tested backup/restore, migration compatibility and RPO/RTO. Do not use a container-local SQLite file for a multi-replica service.

7. CLEANUP / DỌN TÀI NGUYÊN
Inventory EXACT service ARN, ECR repository/image and log groups you created. Confirm account and region before deleting any resource. Delete the lab App Runner service. Delete only your lab registry images/repository if not deliberately retained, and review lab-only logs/roles. Verify no unintended resources remain; billing data can lag. Do not issue broad wildcard cleanup commands or delete shared roles. A paused service is not the same as deleting every billable artifact.

VI: Mỗi bước cloud cần được kiểm tra đúng account/region và do người học tự thực hiện. Bước local chạy được ngay; phần cloud yêu cầu tài khoản có quyền và có thể tốn phí. Không đánh dấu deployment hoàn thành chỉ vì đọc runbook.
