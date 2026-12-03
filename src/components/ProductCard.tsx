import { Link } from "react-router-dom";
import { ArrowUpRight, Check, GitCompareArrows, Plus } from "lucide-react";
import type { Product } from "../types";
import catalog from "../data/catalog.json";

const money = (value: number) =>
  new Intl.NumberFormat("en-US").format(value) + " ₮";

export default function ProductCard({
  product,
  compared,
  onCompare,
  onAdd,
}: {
  product: Product;
  compared: boolean;
  onCompare: (id: string) => void;
  onAdd: (product: Product) => void;
}) {
  const configurable = product.options.some(
    (option) => option.values.length > 1,
  );
  const discounted = Boolean(
    product.originalPrice && product.originalPrice > product.price,
  );
  const category =
    catalog.categories.find((category) =>
      product.categoryIds.includes(category.id),
    )?.name || "Дагалдах хэрэгсэл";
  return (
    <article className={`product-card ${discounted ? "discounted-card" : ""}`}>
      <div className="product-image-wrap">
        <span
          className={`product-badge ${!product.available ? "unavailable" : discounted ? "sale-badge" : ""}`}
        >
          {!product.available
            ? "Дууссан"
            : discounted
              ? `−${Math.floor((1 - product.price / product.originalPrice!) * 100)}%`
              : product.featured
                ? "ОНЦЛОХ"
                : product.brand.includes("HIKVISION")
                  ? "4K SERIES"
                  : "EXPRESS SELECT"}
        </span>
        <button
          aria-label={`${product.name} харьцуулах`}
          aria-pressed={compared}
          className={`compare-toggle ${compared ? "selected" : ""}`}
          onClick={() => onCompare(product.id)}
        >
          {compared ? <Check size={16} /> : <GitCompareArrows size={16} />}
        </button>
        <Link
          className="product-image-button"
          to={`/products/${product.id}`}
          aria-label={`${product.name} дэлгэрэнгүй`}
        >
          <img src={product.image} alt={product.name} loading="lazy" />
          <span className="quick-view">
            Дэлгэрэнгүй <ArrowUpRight size={15} />
          </span>
        </Link>
      </div>
      <div className="product-info">
        <span className="product-brand">{product.brand}</span>
        <Link className="product-name" to={`/products/${product.id}`}>
          {product.name}
        </Link>
        <span className="product-category">{category}</span>
        <div className="product-bottom">
          <div>
            {configurable && <small className="from-price">Эхлэх үнэ</small>}
            {discounted && (
              <del className="original-price">
                {money(product.originalPrice!)}
              </del>
            )}
            <strong className="product-price">{money(product.price)}</strong>
          </div>
          <button
            className="add-button"
            disabled={!product.available}
            onClick={() => onAdd(product)}
            aria-label={`${product.name} ${configurable ? "тохиргоо үзэх" : "сагсанд нэмэх"}`}
          >
            {configurable ? <ArrowUpRight size={20} /> : <Plus size={20} />}
          </button>
        </div>
      </div>
    </article>
  );
}
