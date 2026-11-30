# lab 5 web

Lê Nguyên Ngọc - 24521155

## trong repo có gì
- app/client: frontend react, gộp hết các bài vô đây (bài 0, 1.1, sprint 2, chat bài 2)
- app/server: backend express 5 + mongoose 8 (bài 1.2, api chat bài 2)
- project-rules.md: mấy luật viết code của lab
- TASK_DECOMPOSITION.md: chia việc
- AI_FAILURE_AUDIT.md: chỗ AI viết sai với cách sửa

## chạy thử

cần có trước:
- mongodb atlas (phải là atlas hoặc replica set, mongo chạy đơn lẻ trên máy ko dùng change stream được)
- app trên pusher channels (lấy app id, key, secret, cluster)
- project firebase có bật đăng nhập google, thêm localhost vào authorized domains

server:
```
cd app/server
npm install
```
chép .env.example thành .env rồi điền MONGODB_URI, PUSHER_..., FIREBASE_PROJECT_ID, xong chạy
```
npm run seed
npm run dev
```
server chạy ở localhost:3001

client (mở terminal khác):
```
cd app/client
npm install
```
chép .env.example thành .env, điền VITE_API_URL, VITE_PUSHER_..., VITE_FIREBASE_..., xong chạy
```
npm run dev
```
rồi mở localhost:5173

file .env ko có trên git, chỉ có .env.example để trống

## bài 0 làm được gì
- state chung dùng useReducer, có 2 context riêng cho state với dispatch
- nút đổi sáng tối, đổi tab reels / bằng chứng / chat
- danh sách 15 clip, lọc theo Himass / TanVuu, mỗi trang 6 cái
- lọc với chia trang tính lúc render, ko dùng useEffect
- css dùng @container đổi 1 / 2 / 3 cột, điện thoại 375px ko bị cuộn ngang

## bài 1 làm được gì
- tab reels: video cuộn dọc cao 100dvh, có scroll-snap, video object-fit cover
- video tự phát khi hiện 75% bằng IntersectionObserver, cuộn qua thì tự dừng
- dải chữ chạy bằng css @keyframes, có nút dừng, ai bật giảm chuyển động thì chữ đứng yên
- server có GET /api/v2/reels với PATCH /api/v2/reels/:id/endorse
- endorse tăng bằng $inc nên bấm cùng lúc ko bị mất lượt (thử bằng scripts/stress-endorse.js, 50 request ra đúng 50)

## sprint 2 làm được gì
- tab reels lấy dữ liệu từ server thay cho data giả, có báo đang tải / lỗi
- nút endorse gọi api, đang gửi thì ko gửi thêm được, số lấy theo server trả về
- cuộn nhanh thì chỉ 1 video phát, mấy cái kia dừng

## bài 2 làm được gì
- tab chat có 2 phòng: Community Appeal Hub với Hẹn Hò Nhưng Không Yêu
- server có GET / POST /api/v2/rooms/:roomId/messages, lưu tin vô mongo
- server dùng change stream của mongo, có tin mới thì đẩy qua pusher (kênh room-..., event chat-message), có lưu resume token nên server tắt bật lại ko bị sót tin
- client nghe pusher bằng hook useRealtimeRoom, đổi phòng hay rời tab thì unbind + unsubscribe, chỉ có 1 websocket mở
- tin lịch sử với tin realtime gộp lại, ko bị trùng (lọc theo _id)
- đăng nhập google bằng firebase v10 (modular), chưa đăng nhập thì chỉ xem được, ko gửi được
- gửi tin kèm id token, server kiểm tra bằng firebase-admin, tên người gửi lấy từ token chứ ko tin client

## chưa làm
- bài 3: webmcp (searchEvidenceClips, sendSupportMessage có hỏi người dùng trước), llms.txt, robots.txt
- sprint 3 với homework
