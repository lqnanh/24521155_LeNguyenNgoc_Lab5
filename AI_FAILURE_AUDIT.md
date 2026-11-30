# ai failure audit lab 5

## 0
- AppProvider.jsx: AI để chung component với 2 hook useAppState, useAppDispatch trong 1 file nên oxlint báo only-export-components, sửa file này thì vite reload cả trang
- Chưa sửa vì chỉ là warning, app vẫn chạy đúng

- EvidenceCard.jsx: AI dùng h3 cho tên clip trong khi trang chỉ có h1, nhảy cấp tiêu đề, lighthouse báo heading-order
- Sửa: đổi h3 thành h2

- EvidenceCard.jsx: alt ảnh lặp lại đúng tên clip đã hiện ngay bên dưới, trình đọc màn hình đọc 2 lần
- Chưa sửa vì lỗi nhẹ, không ảnh hưởng chức năng

- Pagination.jsx: bấm Sau tới trang cuối thì nút bị disabled, focus bàn phím rơi về body, phải tab lại từ đầu trang
- Chưa sửa vì lỗi nhẹ, chuột vẫn dùng bình thường 

## 1
- reels.js: AI đưa 2 link video google (ForBiggerBlazes, ForBiggerJoyrides) đã chết, mở ra bị 403 forbidden, link w3schools cũng lúc được lúc 403
- Sửa: thay hết bằng clip mẫu mới


- server/index.js: AI viết app.listen(PORT, () => ...) bỏ qua tham số lỗi, express 5 gọi callback kèm err khi cổng bị chiếm (EADDRINUSE) nên vẫn in "Server chạy tại..." dù server ko chạy
- Sửa: callback nhận err, có lỗi thì in ra rồi process.exit(1)

## 2
- ReelFeed.jsx, ReelCard.jsx: AI lần 2 vẫn trả từng đoạn dù prompt ghi rõ trả nguyên file, đoạn của ReelCard còn ghi export function ReelCard trong khi file thật là export default
- Sửa: tự ghép, giữ export default như cũ

- Reels.css: prompt kêu sửa màu chữ thông báo trong .reel-feed cho theme sáng nhưng AI bỏ qua, ko có trong phần css trả về
- Sửa: - Sửa: thêm .reel-feed > p màu trắng cố định, padding 16px

- EndorseButton.jsx: nút bị disabled lúc đang gửi nên trình duyệt bỏ focus, nhấn Enter xong focus rơi về body, người dùng bàn phím phải tab lại từ đầu
- Sửa: bỏ disabled, dùng aria-disabled, chặn bấm trùng bằng pendingRef có sẵn

- changeStream.js: stream lỗi thì mở lại sau 5s nhưng mở mới từ lúc đó, ko dùng resume token, tin nhắn gửi trong lúc stream chết vẫn lưu db nhưng ko được đẩy qua pusher
- Sửa: lưu change._id của sự kiện cuối, mở lại bằng resumeAfter

- appReducer.js: SET_MESSAGES ghi đè cả danh sách, tin mới tới qua pusher trước khi lịch sử tải xong thì bị xoá khỏi màn hình
- Sửa: SET_MESSAGES gộp lịch sử với tin đang có, bỏ trùng _id, sắp theo createdAt

- appReducer.js + useRoomHistory.js: SET_MESSAGES ko kiểm tra phòng, đổi phòng đúng lúc lịch sử phòng cũ về thì phòng mới hiện tin của phòng cũ
- Sửa: SET_MESSAGES gửi kèm roomId, reducer bỏ qua nếu khác activeRoom

- ChatForm.jsx: chưa đăng nhập thì ChatForm render thêm 1 AuthBar trong khi ChatRoom đã có AuthBar ở đầu, ra 2 nút "Đăng nhập bằng Google", mỗi cái có state riêng
- Sửa: bỏ AuthBar trong ChatForm, chỉ để câu nhắc đăng nhập

## 3
- App.jsx: đề bắt trả nguyên file mà AI chỉ đưa 2 đoạn bảo tự chèn (import với dòng gọi useEvidenceMcp())
- Sửa: tự ghép vô App.jsx, thêm đuôi .js/.jsx cho import giống mấy file khác