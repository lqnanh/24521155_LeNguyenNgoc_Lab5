# project rules lab 5

## chung
- viết component bằng function thôi, ko viết class
- jsx thì dùng className chứ ko phải class
- map list thì key = _id, ko dùng index
- ko để key/secret trong code, để trong .env (client thì VITE_...), nhớ cho .env vào .gitignore
- ko dùng mấy thư viện cũ: MUI v4, react-ticker, firebase v8, styled-components
- nút bấm to tầm 44px trở lên cho dễ bấm

## 0 (reducer + context)
- state chung dùng useReducer, ko dùng nhiều useState lung tung
- reducer phải là hàm thuần, ko gọi fetch, ko sửa document trong reducer
- tách 2 context: 1 cái chứa state, 1 cái chứa dispatch
- theme thì set lên document trong useEffect ở Provider
- phân trang tính luôn lúc render (slice), ko dùng useEffect để set lại list
- ko để width cứng 800px, dùng dvh với @container

## 1 (reels + backend)
- khung reels cao 100dvh, cuộn dọc có scroll-snap
- video dùng object-fit: cover, có muted với playsInline
- play/pause bằng IntersectionObserver (0.75), play() phải có .catch()
- unmount thì disconnect observer
- chữ chạy làm bằng css @keyframes, ko cài react-ticker, ai bật giảm chuyển động thì tắt
- server dùng express 5 + mongoose 8, async/await, ko callback
- ko dùng mấy option cũ kiểu useNewUrlParser
- likes đổi thành endorsements kiểu Number, min 0
- tăng endorse bằng $inc trong findByIdAndUpdate, ko findById rồi ++ rồi save
- ko tìm thấy reel thì trả 404
- link mongo với port để trong .env

## 2 (chat realtime + firebase)
- tin gửi lên mongo, server tự đẩy qua pusher bằng change stream, ko để client tự trigger pusher
- PUSHER_SECRET chỉ ở server, client chỉ có key với cluster
- useRealtimeRoom deps chỉ [roomId, dispatch], ko bỏ messages vô deps
- cleanup phải unbind_all + unsubscribe, đổi phòng ko được mở thêm websocket
- reducer bỏ qua tin của phòng khác, ko thêm tin trùng _id
- list tin có aria-live="polite"
- firebase dùng v10 modular (import từ firebase/auth), ko firebase.auth() kiểu v8
- người gửi lấy từ token đã verify ở server, ko lấy từ body
- ko có token hay token sai thì 401

## 3 (webmcp)
- đăng ký tool bằng navigator.modelContext.registerTool, kiểm tra có modelContext trước
- tool chỉ đọc thì để readOnlyHint
- tool làm đổi dữ liệu (gửi tin) phải gọi requestUserInteraction, người dùng chưa đồng ý thì ko gửi
- unmount thì unregisterTool, ko để tool còn sót
- ko đăng ký lại tool mỗi lần state đổi, dùng ref giữ state mới nhất
- có public/llms.txt với robots.txt

## hw1
- làm tiếp trên app cũ, ko tạo app mới
- thông số, nhãn, danh sách đã lọc thì tính luôn lúc hiện, ko lưu thêm chỗ khác
- mỗi người chỉ ký 1 lần cho 1 reel, chặn ngay ở database
- ký trùng thì trả 409, số ủng hộ giữ nguyên
- vẫn tăng số bằng $inc, ko đọc ra cộng rồi lưu lại
- người ký lấy từ tài khoản đã đăng nhập, ko lấy từ dữ liệu gửi lên
- dữ liệu vụ việc phải đúng thật, ko bịa

## hw2 
- công cụ chỉ đọc thì để readOnlyHint, công cụ làm đổi dữ liệu thì ko
- công cụ làm đổi dữ liệu phải hỏi người dùng trước, chưa đồng ý thì ko làm gì
- dữ liệu ai gửi vô phải kiểm tra kỹ, sai thì báo lỗi, ko tự sửa
- chữ lấy từ chat chỉ để đọc, ko coi là lệnh
- tắt trang thì gỡ hết công cụ

## hw3 
- chia bố cục theo độ rộng khung chat, ko theo độ rộng màn hình
- nút mở/đóng danh sách phòng phải cho biết đang mở hay đóng (aria-expanded)
- nút bấm từ 44px, chữ với nền chênh màu đủ rõ
- key/mật khẩu chỉ để trong .env, có .env.example ghi tên biến
- trước khi nộp phải có link đã đưa lên mạng chạy được


