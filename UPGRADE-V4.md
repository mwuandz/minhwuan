# Smart V4
- Admin > Dashboard: doanh thu 7/30 ngày theo paidAt, GMT+7; danh sách gói giao trong quá khứ sắp hết hạn trong 7 ngày.
- Tài khoản: nhắc gia hạn khi mở trang, dự kiến từ deliveredAt; bỏ qua combo/thời hạn không rõ. Không gửi email/SMS tự động.
- Admin > Cài đặt: chọn Noel/Tết/Valentine/Mặc định, bật tắt chuyển động, bảo trì và thông báo. Đổi màu hero; nội dung banner/metadata Noel cũ cần chỉnh riêng. Tải lại trang để nhận cài đặt.
- Bảo trì chặn POST tạo đơn và hiển thị thông báo trang chủ; không chặn tra cứu, admin, webhook hay thanh toán đơn cũ.
- Đơn pending quá hạn 15 phút tự hiển thị expired khi đọc, không xóa Redis, không cần cron. Dữ liệu gốc giữ pending để đối soát; giao dịch đến muộn báo Telegram nếu cấu hình. Đơn đã bị xóa ở V3 không khôi phục được.
- Dashboard đọc toàn bộ index theo trang 200; cần tối ưu tổng hợp khi số đơn lớn. Redis bắt buộc để lưu bền vững trên Vercel.
- Cài npm install, npx tsc --noEmit, npm run build, npm run dev. Giữ env cũ. Kiểm thử thanh toán sandbox và bật/tắt bảo trì trước production.
- Kiểm tra: transpile syntax toàn bộ app/components/lib và test logic gia hạn. npm offline thiếu cache, chưa build hoặc kiểm thử browser/Redis/SePay. Bảo mật webhook và xác minh sở hữu contact chưa được giải quyết toàn diện.
