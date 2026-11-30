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


