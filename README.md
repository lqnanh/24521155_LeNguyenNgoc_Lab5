# lab 5 web

Lê Nguyên Ngọc - 24521155

## trong repo có gì
- app/client: frontend react, gộp hết các bài vô đây (đang có bài 0 với 1.1)
- app/server: backend express 5 + mongoose 8 (đang có bài 1.2)
- project-rules.md: mấy luật viết code của lab
- TASK_DECOMPOSITION.md: chia việc
- AI_FAILURE_AUDIT.md: chỗ AI viết sai với cách sửa

## chạy thử

server (cần mongodb, dùng atlas hoặc mongo trên máy):
```
cd app/server
npm install
```
chép .env.example thành .env rồi điền MONGODB_URI, xong chạy
```
npm run seed
npm run dev
```
server chạy ở localhost:3001

client (mở terminal khác):
```
cd app/client
npm install
npm run dev
```
rồi mở localhost:5173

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

## chưa làm
- sprint 2: client lấy reels từ server, nút endorse
- bài 2, 3 với homework
