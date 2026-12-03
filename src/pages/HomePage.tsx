import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  Fingerprint,
  Flame,
  House,
  Phone,
  ShieldCheck,
  Sparkles,
  Speaker,
  Wifi,
  Zap,
  Building2,
  Store,
} from "lucide-react";
import catalog from "../data/catalog.json";
import HomePromotions from "../components/HomePromotions";
import type { Product } from "../types";
const categoryIcons = [Camera, Zap, Fingerprint, Flame, Speaker];
export default function HomePage({
  products,
  compare,
  onCompare,
  onAdd,
  onDetail,
}: {
  products: Product[];
  compare: string[];
  onCompare: (id: string) => void;
  onAdd: (product: Product) => void;
  onDetail: (product: Product) => void;
}) {
  const navigate = useNavigate();
  const hero =
    products.find((product) => product.id === "840098") || products[0];
  function browse(id = 0) {
    navigate(id ? "/products?category=" + id : "/products");
  }
  return (
    <div className="home-page">
      <section className="hero container" aria-labelledby="hero-heading">
        <div className="hero-copy">
          <div className="eyebrow">
            <span /> АЮУЛГҮЙ ОРЧИН. АМАР ТАЙВАН АМЬДРАЛ.
          </div>
          <h1 id="hero-heading">
            Хамгаалалт.
            <br />
            <span>Хязгааргүй.</span>
          </h1>
          <p>
            Таны гэр, бизнес, үнэ цэнтэй бүхэнд.
            <br />
            Ухаалаг технологиор илүү тайван амьдралыг бүтээнэ.
          </p>
          <div className="hero-buttons">
            <button className="button primary" onClick={() => browse()}>
              Бүтээгдэхүүн үзэх <ArrowUpRight size={19} />
            </button>
            <a className="text-button" href="tel:69936006">
              Зөвлөгөө авах <ArrowRight size={17} />
            </a>
          </div>
          <div className="hero-proof">
            <span className="proof-icon">
              <ShieldCheck size={22} />
            </span>
            <span>
              <strong>Технологи дэлхийгээс. Үйлчилгээ биднээс.</strong>
              <small>Dahua · Hikvision · Seetong · TP-Link</small>
            </span>
          </div>
        </div>
        <div className="hero-visual">
          <div className="visual-top">
            <span className="live-label">
              <i /> SMART SECURITY
            </span>
            <span>EXPRESS / 01</span>
          </div>
          <span className="hero-watermark" aria-hidden="true">
            4K
          </span>
          <img
            className="hero-camera"
            src={hero.image}
            alt="Hikvision 8MP Smart Hybrid Light хяналтын камер"
            fetchPriority="high"
          />
          <div className="camera-callout">
            <span className="crosshair">+</span>
            <span>
              Өдөр ч. Шөнө ч.<strong>Бүхнийг тод хар.</strong>
            </span>
          </div>
          <div className="spec-pill">
            <span>
              <Wifi size={16} /> IP CAMERA
            </span>
            <span>8MP</span>
            <span>4K UHD</span>
          </div>
          <button className="hero-product" onClick={() => onDetail(hero)}>
            <span>
              <small>HIKVISION · SMART HYBRID LIGHT</small>
              <strong>Нарийвчлал бүр үнэ цэнтэй.</strong>
            </span>
            <span className="circle-arrow">
              <ArrowUpRight size={22} />
            </span>
          </button>
          <span className="visual-corner corner-one" />
          <span className="visual-corner corner-two" />
        </div>
      </section>
      <section
        className="categories-section container"
        aria-labelledby="categories-heading"
      >
        <div className="section-heading">
          <div>
            <div className="eyebrow muted">ХАМГААЛАЛТЫН ЭКОСИСТЕМ</div>
            <h2 id="categories-heading">Танд хэрэгтэй бүхнийг.</h2>
          </div>
          <button className="text-button" onClick={() => browse()}>
            Бүх бүтээгдэхүүн <ArrowUpRight size={18} />
          </button>
        </div>
        <div className="category-grid">
          {catalog.categories.map((item, index) => {
            const Icon = categoryIcons[index] || Camera;
            return (
              <button
                key={item.id}
                className="category-card"
                onClick={() => browse(item.id)}
              >
                <span className="category-number">0{index + 1}</span>
                <Icon className="category-icon" size={37} strokeWidth={1.3} />
                <span className="category-name">
                  {item.name === "Туслах бүтээгдхүүн"
                    ? "Дагалдах хэрэгсэл"
                    : item.name}
                  <ArrowUpRight size={17} />
                </span>
                <span className="category-description">
                  {
                    [
                      "Гадна, дотор, IP камер",
                      "Бичигч, switch, хадгалалт",
                      "Ухаалаг хандалтын шийдэл",
                      "Эрсдэлийг эрт илрүүлнэ",
                      "Мэдээллийг хүн бүрд",
                    ][index]
                  }
                </span>
              </button>
            );
          })}
        </div>
      </section>
      <HomePromotions
        products={products}
        compare={compare}
        onCompare={onCompare}
        onAdd={onAdd}
      />
      <section
        className="solution-section container"
        id="solutions"
        aria-labelledby="solutions-heading"
      >
        <div className="section-heading">
          <div>
            <div className="eyebrow muted">ОРОН ЗАЙ БҮРД ТОХИРОХ ШИЙДЭЛ</div>
            <h2 id="solutions-heading">
              Таны орон зай.
              <br />
              Таны хамгаалалт.
            </h2>
          </div>
          <p className="section-description">
            Жижиг орон зайгаас томоохон төсөл хүртэл.
            <br />
            Хэрэгцээнд тань нийцсэн шийдлийг хамтдаа бүтээе.
          </p>
        </div>
        <div className="solution-grid">
          {[
            {
              icon: House,
              title: "Гэр бүлдээ амар тайван.",
              label: "ГЭР, ОРОН СУУЦ",
              image: "/assets/solution-home.jpg",
              text: "Хаанаас ч гэрээ хянах ухаалаг шийдэл",
            },
            {
              icon: Store,
              title: "Бизнесээ итгэлтэй удирд.",
              label: "ДЭЛГҮҮР, ҮЙЛЧИЛГЭЭ",
              image: "/assets/solution-store.jpg",
              text: "Өдөр тутмын үйл ажиллагаагаа хяналтдаа",
            },
            {
              icon: Building2,
              title: "Том төсөлд цогц шийдэл.",
              label: "ОФФИС, БАЙГУУЛЛАГА",
              image: "/assets/solution-office.jpg",
              text: "Нэвтрэх системээс нэгдсэн хамгаалалт хүртэл",
            },
          ].map((item) => (
            <a
              className="solution-card"
              key={item.label}
              href={`mailto:expresscctvs@gmail.com?subject=${encodeURIComponent(item.label + " — зөвлөгөө авах")}`}
            >
              <img src={item.image} alt="" loading="lazy" />
              <div className="solution-overlay" />
              <span className="solution-label">
                <item.icon size={16} />
                {item.label}
              </span>
              <div className="solution-copy">
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <span className="solution-action">
                  Шийдэл авах <ArrowUpRight size={18} />
                </span>
              </div>
            </a>
          ))}
        </div>
      </section>
      <section
        className="brand-strip container"
        aria-label="Бүтээгдэхүүний брэндүүд"
      >
        <span>
          ДЭЛХИЙН ТЕХНОЛОГИ.
          <br />
          <strong>ТАНЫ ДЭРГЭД.</strong>
        </span>
        <span className="partner dahua">
          dahua<small>TECHNOLOGY</small>
        </span>
        <span className="partner hikvision">HIKVISION</span>
        <span className="partner seetong">SEETONG</span>
        <span className="partner tplink">
          tp-link<span>®</span>
        </span>
        <span className="partner seagate">
          Seagate<span>®</span>
        </span>
      </section>
      <section className="about-section container" id="about">
        <div className="about-number">
          <span className="about-stat-label">БИДНИЙ ТУРШЛАГА</span>
          <strong>2015</strong>
          <span>ОНООС ХОЙШ</span>
          <p>
            Хамгаалалтын технологи,
            <br />
            угсралт суурилуулалт.
          </p>
        </div>
        <div className="about-copy">
          <div className="eyebrow muted">БИДНИЙ ТУХАЙ · EXPRESS CCTV</div>
          <h2>
            Бид таны тайван
            <br />
            амьдралын төлөө.
          </h2>
          <p>
            Хяналтын камер, холбоо дохиолол, угсралт суурилуулалтын чиглэлээр
            2015 оноос ажиллаж байна. Хот, хөдөө орон нутгийн камержуулалт,
            барилгын цахилгаан, холбооны ажлын туршлагаа таны хэрэгцээнд
            зориулна.
          </p>
          <Link className="button dark" to="/about">
            Бидний тухай дэлгэрэнгүй <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className="about-seal">
          <ShieldCheck size={48} strokeWidth={1} />
          <span>EXPRESS CCTV</span>
          <strong>
            Таны итгэл.
            <br />
            Бидний хариуцлага.
          </strong>
        </div>
      </section>
      <section className="consultation container">
        <div className="consultation-icon">
          <Sparkles size={30} />
        </div>
        <div>
          <span className="eyebrow">ЗӨВ СОНГОЛТ ЗӨВЛӨГӨӨНӨӨС ЭХЭЛНЭ</span>
          <h2>Хаанаас эхлэхээ мэдэхгүй байна уу?</h2>
          <p>Хэрэгцээгээ хэлээрэй. Бид тохирох шийдлийг санал болгоё.</p>
        </div>
        <a className="button white" href="tel:69936006">
          <Phone size={18} /> 6993 6006 <ArrowUpRight size={18} />
        </a>
      </section>
    </div>
  );
}
