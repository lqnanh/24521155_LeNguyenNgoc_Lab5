# task decomposition lab 5

## setup
- [ ] tạo project exc0 (vite + react)
- [ ] tạo project-rules.md, TASK_DECOMPOSITION.md, AI_FAILURE_AUDIT.md
- [ ] push lên github

## 0.1
- [ ] viết appReducer (đổi theme, đổi tab)
- [ ] viết AppProvider có 2 context state / dispatch
- [ ] làm nút đổi theme
- [ ] sửa mấy lỗi cũ (class=, theme bị ngược)

## 0.2
- [ ] tạo data clips giả có _id
- [ ] viết EvidenceGrid, tính totalPages với visibleItems trong render
- [ ] nút trang trước / trang sau
- [ ] css responsive, bỏ 800px

## gộp project
- [ ] gộp exc0 vô app/client, tạo app/server

## 1.1
- [ ] tạo data reels giả (có _id, video, endorsements)
- [ ] làm ReelCard có video, IntersectionObserver play/pause
- [ ] nút bật tắt video
- [ ] làm list reels cuộn dọc, scroll-snap, 100dvh
- [ ] chữ chạy bằng css
- [ ] cho vô tab reels

## 1.2
- [ ] làm server express, kết nối mongo
- [ ] làm model EvidenceReel (endorsements kiểu số)
- [ ] thêm vài reel mẫu vô db
- [ ] route lấy danh sách reels
- [ ] route PATCH endorse dùng $inc

## sprint 2
- [ ] client lấy reels từ server thay data giả
- [ ] nút endorse gọi api
- [ ] thử cuộn nhanh xem video có tự dừng ko
- [ ] thử bấm nhiều lần liền xem số có đúng ko

## 2.1 (server chat)
- [ ] model Message (roomId, người gửi, text tối đa 500)
- [ ] route lấy 50 tin mới nhất với route gửi tin
- [ ] tạo app pusher, để key trong .env
- [ ] change stream watch insert rồi pusher.trigger
- [ ] lưu resume token để restart ko mất tin

## 2.2 (client chat)
- [ ] thêm activeRoom, messages vô reducer
- [ ] hook useRealtimeRoom, deps chỉ [roomId, dispatch], cleanup unbind_all
- [ ] hook lấy lịch sử phòng, gộp với tin realtime ko trùng
- [ ] làm ChatRoom với ChatForm, aria-live cho list tin
- [ ] mở devtools xem chỉ có 1 websocket

## 2.3 (firebase)
- [ ] tạo project firebase, bật đăng nhập google
- [ ] client đăng nhập bằng firebase v10 modular, ko dùng v8
- [ ] gửi tin kèm id token
- [ ] server kiểm tra token bằng firebase-admin, sai thì 401

## 3.1 (webmcp đọc)
- [ ] hook useEvidenceMcp đăng ký searchEvidenceClips, readOnlyHint
- [ ] ko có navigator.modelContext thì bỏ qua
- [ ] unmount thì unregisterTool

## 3.2 (webmcp ghi + llms.txt)
- [ ] tool sendSupportMessage, bắt requestUserInteraction trước khi gửi
- [ ] người dùng ko đồng ý thì ko gửi
- [ ] public/llms.txt ghi api với luật cho agent
- [ ] public/robots.txt

## sprint 3
- [ ] ghép chat realtime + firebase + tool webmcp
- [ ] thử gửi 10 tin xem vẫn 1 websocket
- [ ] thử agent gửi tin phải hiện hỏi xác nhận

## hw1 
- [ ] thêm vô dữ liệu reel: vòng đấu, độ lệch tiếng/hình, mốc thời gian bị ban
- [ ] thêm vài reel mẫu có đủ thông tin mới
- [ ] làm bảng thông số hiện trên mỗi video (fps, độ giật, độ lệch)
- [ ] gắn nhãn tốt / tạm / lỗi theo fps
- [ ] lọc clip theo người chơi và theo vòng đấu
- [ ] làm bảng lưu chữ ký, mỗi người chỉ ký 1 lần cho 1 reel
- [ ] phải đăng nhập mới được ủng hộ
- [ ] ký lần 2 thì báo đã ký rồi, số ủng hộ ko tăng
- [ ] thử bấm nhiều lần liền xem số có đúng ko

## hw2 
- [ ] công cụ xem thông số của 1 reel (chỉ đọc)
- [ ] công cụ so mốc thời gian bị ban với video (chỉ đọc)
- [ ] công cụ soạn đơn kháng cáo, kiểm tra kỹ dữ liệu đầu vào
- [ ] soạn đơn phải hỏi người dùng trước, ko đồng ý thì thôi
- [ ] tin nhắn chat đưa cho ai chỉ là để đọc, ai ko được làm theo lời trong đó
- [ ] cập nhật llms.txt với robots.txt cho đủ công cụ mới
- [ ] thử ai soạn đơn phải hiện hỏi xác nhận

## hw3 
- [ ] màn hình hẹp thì danh sách phòng thu lại thành nút mở/đóng
- [ ] nút đủ to, chữ trên bong bóng chat dễ đọc
- [ ] chạy lighthouse, điểm dễ dùng từ 95 trở lên
- [ ] gửi 20 tin xem vẫn 1 websocket
- [ ] đưa server với web lên mạng, ghi link vô README
- [ ] kiểm tra ko có key/mật khẩu nào bị đẩy lên github
- [ ] ghi thêm lỗi của ai vô AI_FAILURE_AUDIT.md
