import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  Megaphone,
  Percent,
  Phone,
} from "lucide-react";
import type { Product } from "../types";
import ProductCard from "./ProductCard";

export function HomeBroadcast() {
  return (
    <div className="home-broadcast container">
      <span>
        <Megaphone size={15} />
        <strong>EXPRESS МЭДЭЭ</strong>
      </span>
      <p>Камер, бичигч, 4G solar — хямдарсан сонголтуудыг нэг дор.</p>
      <Link to="/products?sale=1">
        Хямдрал үзэх <ArrowRight size={15} />
      </Link>
    </div>
  );
}

export default function HomePromotions({
  products,
  compare,
  onCompare,
  onAdd,
}: {
  products: Product[];
  compare: string[];
  onCompare: (id: string) => void;
  onAdd: (product: Product) => void;
}) {
  const preferred = ["795759", "791062", "792073", "791363"];
  const discounted = products
    .filter(
      (product) =>
        product.originalPrice && product.originalPrice > product.price,
    )
    .sort((a, b) => {
      const rank = (id: string) =>
        preferred.includes(id) ? preferred.indexOf(id) : 99;
      return rank(a.id) - rank(b.id);
    });
  return (
    <>
      <section className="home-deals container" aria-labelledby="deals-heading">
        <div className="section-heading">
          <div>
            <div className="eyebrow">
              <Percent size={13} /> ХЯМДАРСАН БҮТЭЭГДЭХҮҮН
            </div>
            <h2 id="deals-heading">
              Илүү ухаалаг үнэ.
              <br />
              <span>Илүү найдвартай хамгаалалт.</span>
            </h2>
          </div>
          <Link className="text-button" to="/products?sale=1">
            Бүх хямдрал ({discounted.length}) <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className="product-grid">
          {discounted.slice(0, 4).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              compared={compare.includes(product.id)}
              onCompare={onCompare}
              onAdd={onAdd}
            />
          ))}
        </div>
      </section>
      <section
        className="broadcast-section container"
        aria-labelledby="broadcast-heading"
      >
        <div className="section-heading">
          <div>
            <div className="eyebrow muted">EXPRESS UPDATE</div>
            <h2 id="broadcast-heading">Мэдээ, зарлал.</h2>
          </div>
          <span className="broadcast-edition">
            ТЕХНОЛОГИ · ШИЙДЭЛ · ЗӨВЛӨГӨӨ
          </span>
        </div>
        <div className="broadcast-grid">
          <article className="broadcast-card broadcast-dark">
            <div className="broadcast-meta">
              <Megaphone size={16} />
              <span>ЗӨВЛӨГӨӨ, СУУРИЛУУЛАЛТ</span>
            </div>
            <h3>
              Таны орон зайд
              <br />
              ямар камер тохирох вэ?
            </h3>
            <p>
              Гэр, дэлгүүр, оффисын хэрэгцээнд тохирох тоног төхөөрөмжийн
              сонголтоо бидэнтэй ярилцаарай.
            </p>
            <a href="tel:69936006">
              Зөвлөхтэй холбогдох <Phone size={17} />
            </a>
            <span className="broadcast-orbit" aria-hidden="true" />
          </article>
          <article className="broadcast-card broadcast-audio">
            <div className="broadcast-meta">
              <AudioLines size={17} />
              <span>ЗАРЛАН МЭДЭЭЛЭХ СИСТЕМ</span>
            </div>
            <h3>
              Мэдээллийг
              <br />
              хүн бүрд хүргэ.
            </h3>
            <p>
              Байгууллага, үйлчилгээний орон зайд зориулсан зарлан мэдээлэх
              төхөөрөмжүүдтэй танилцаарай.
            </p>
            <Link to="/products?category=331374">
              Төхөөрөмж үзэх <ArrowUpRight size={18} />
            </Link>
            <div className="audio-wave" aria-hidden="true">
              {Array.from({ length: 19 }, (_, i) => (
                <i
                  key={i}
                  style={{
                    height: `${18 + Math.abs(Math.sin(i * 1.7)) * 65}%`,
                  }}
                />
              ))}
            </div>
          </article>
        </div>
      </section>
    </>
  );
}
