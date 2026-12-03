import { ExternalLink, Phone, ShoppingBag } from "lucide-react";
import type { Product } from "../types";
const money = (value: number) =>
  new Intl.NumberFormat("en-US").format(value) + " ₮";
const isConfigurable = (product: Product) =>
  product.options.some((option) => option.values.length > 1);
export default function ProductPage({
  detail,
  onAdd,
}: {
  detail: Product;
  onAdd: (product: Product) => void;
}) {
  return (
    <div className="product-detail">
      <div className="detail-image">
        <img src={detail.image} alt={detail.name} />
      </div>
      <div>
        <span className="eyebrow muted">{detail.brand}</span>
        <h1>{detail.name}</h1>
        <span className="detail-id">Барааны код: {detail.id}</span>
        {detail.originalPrice && detail.originalPrice > detail.price && (
          <del className="original-price">{money(detail.originalPrice)}</del>
        )}
        <p className="detail-price">
          {money(detail.price)}
          {isConfigurable(detail) && <small>эхлэх үнэ</small>}
        </p>
        <p className="detail-availability">
          <span className={detail.available ? "stock-dot" : "stock-dot out"} />
          {detail.available
            ? "Нийтэлсэн мэдээллээр бэлэн"
            : "Нийтэлсэн мэдээллээр дууссан"}
        </p>
        {detail.description && <p>{detail.description}</p>}
        {detail.options.length > 0 && (
          <div className="detail-options">
            {detail.options.map((option) => (
              <div key={option.title}>
                <strong>{option.title}</strong>
                <span>{option.values.join(" · ")}</span>
              </div>
            ))}
          </div>
        )}
        {isConfigurable(detail) ? (
          <>
            <p className="fine-print">
              Сонголтоос хамаарч үнэ өөрчлөгдөнө. Тохирох хувилбар, эцсийн үнийг
              эх сайтаас шалгана уу.
            </p>
            <a
              className="button primary"
              href={detail.sourceUrl}
              target="_blank"
              rel="noreferrer"
            >
              Хувилбар, үнэ шалгах <ExternalLink size={16} />
            </a>
          </>
        ) : (
          <button
            className="button primary"
            disabled={!detail.available}
            onClick={() => onAdd(detail)}
          >
            <ShoppingBag size={17} /> Сагсанд нэмэх
          </button>
        )}
        <p className="fine-print">
          Үнэ, үлдэгдэл нь expresscctv.mn сайтын нийтэлсэн мэдээлэл. Худалдан
          авахаас өмнө баталгаажуулна уу.
        </p>
        <a className="text-button" href="tel:69936006">
          <Phone size={16} /> Мэргэжлийн зөвлөгөө авах
        </a>
      </div>
    </div>
  );
}
