import { ArrowUpRight, LockKeyhole, Phone, ShoppingBag } from "lucide-react";
import type { CartLine, Product } from "../types";
import ReceiptStatus from "./ReceiptStatus";
import DeliveryOptions from "./DeliveryOptions";

const money = (value: number) =>
  new Intl.NumberFormat("en-US").format(value) + " ₮";

export default function Checkout({
  cart,
  products,
}: {
  cart: CartLine[];
  products: Product[];
}) {
  const lines = cart.map((line) => ({
    ...line,
    product: products.find((product) => product.id === line.id)!,
  }));
  const subtotal = lines.reduce(
    (sum, line) => sum + line.product.price * line.quantity,
    0,
  );
  return (
    <div className="checkout">
      <div className="checkout-intro">
        <ShoppingBag size={21} />
        <p>
          Сонгосон барааныхаа мэдээллийг нягтлаарай. Үнэ, үлдэгдэл, захиалгыг
          манай зөвлөхтэй баталгаажуулна.
        </p>
      </div>
      <div className="checkout-lines">
        {lines.map((line) => (
          <div key={line.id}>
            <img src={line.product.image} alt={line.product.name} />
            <span>
              <strong>{line.product.name}</strong>
              <small>
                {line.quantity} ш × {money(line.product.price)}
              </small>
            </span>
            <b>{money(line.quantity * line.product.price)}</b>
          </div>
        ))}
      </div>
      <div className="checkout-subtotal">
        <span>Барааны урьдчилсан дүн</span>
        <strong>{money(subtotal)}</strong>
      </div>
      <section className="checkout-section" aria-labelledby="payment-heading">
        <div className="checkout-section-title">
          <h3 id="payment-heading">Төлбөрийн арга</h3>
          <span className="pending-badge">Одоогоор идэвхгүй</span>
        </div>
        <div className="payment-method">
          <span className="qpay-logo">
            Q<span>Pay</span>
          </span>
          <span>
            <strong>QPay</strong>
            <small>Банкны апп-аараа төлөх</small>
          </span>
          <LockKeyhole size={19} />
        </div>
        <p className="checkout-note">
          Онлайн төлбөр хараахан идэвхжээгүй байна. Одоогоор төлбөр авахгүй,
          захиалга үүсгэхгүй. Захиалгаа утсаар баталгаажуулна уу.
        </p>
        <button className="button payment-disabled" disabled>
          QPay төлбөр идэвхгүй <LockKeyhole size={15} />
        </button>
      </section>
      <DeliveryOptions />
      <ReceiptStatus />
      <a className="button primary checkout-contact" href="tel:69936006">
        <Phone size={17} /> Зөвлөхтэй холбогдох <ArrowUpRight size={17} />
      </a>
    </div>
  );
}
