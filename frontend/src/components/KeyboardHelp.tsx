import { useRef } from 'react';
import { Keyboard } from 'lucide-react';

export default function KeyboardHelp() {
  const dialog = useRef<HTMLDialogElement>(null);
  return <>
    <button className="icon-button" aria-label="Hướng dẫn bàn phím" title="Hướng dẫn bàn phím" onClick={() => dialog.current?.showModal()}><Keyboard size={19} /></button>
    <dialog ref={dialog} className="keyboard-help" aria-labelledby="keyboard-help-title">
      <h2 id="keyboard-help-title">Học bằng bàn phím</h2>
      <p>Tab đến thao tác bạn muốn. Viền xanh cho biết bạn đang ở đâu.</p>
      <dl>
        <dt>Tab / Shift + Tab</dt><dd>Đi tới / quay lại thao tác</dd>
        <dt>Enter / Space</dt><dd>Kích hoạt nút đang chọn</dd>
        <dt>Esc</dt><dd>Đóng hộp thoại hoặc menu</dd>
        <dt>1–4</dt><dd>Chọn đáp án hoặc mức nhớ trong bài luyện có ghi phím</dd>
        <dt>R</dt><dd>Nghe lại trong phần luyện từ / ôn tập</dd>
        <dt>Ctrl / ⌘ + Enter</dt><dd>Gửi câu ở Luyện câu và Câu của tôi</dd>
      </dl>
      <p>Phím tắt bài luyện chỉ hoạt động khi focus ở trong bài, không chen vào lúc bạn nhập văn bản. Dùng “Bỏ qua điều hướng” ở đầu trang để vào nội dung nhanh.</p>
      <form method="dialog"><button className="primary-button">Đã hiểu · Esc</button></form>
    </dialog>
  </>;
}
