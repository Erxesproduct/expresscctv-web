import { ReceiptText, ShieldCheck } from "lucide-react";

export default function ReceiptStatus() {
  return (
    <section className="checkout-section" aria-labelledby="receipt-heading">
      <div className="checkout-section-title">
        <h3 id="receipt-heading">
          <ReceiptText size={17} /> И-баримт
        </h3>
        <span className="pending-badge">Баримт үүсээгүй</span>
      </div>
      <p className="checkout-note">
        Энэ тойм нь төлбөрийн баримт биш. Төлбөр, захиалга баталгаажиж, баримт
        амжилттай бүртгэгдсэний дараа И-баримтаа авна.
      </p>
      <div className="receipt-notice">
        <ShieldCheck size={16} />
        <span>
          Баримтын мэдээллээ баталгаажсан захиалгатайгаа тулгаж шалгаарай.
        </span>
      </div>
    </section>
  );
}
