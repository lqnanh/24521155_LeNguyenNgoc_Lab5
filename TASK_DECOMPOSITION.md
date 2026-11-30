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
