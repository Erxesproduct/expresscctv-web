import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  Fingerprint,
  Flame,
  GitCompareArrows,
  Headphones,
  House,
  Menu,
  Minus,
  Package,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Speaker,
  Truck,
  Wifi,
  X,
  Zap,
  Building2,
  Store,
  Mail,
  ExternalLink,
} from "lucide-react";
import catalog from "./data/catalog.json";
import Modal from "./components/Modal";
import Checkout from "./components/Checkout";
import type { CartLine, Product } from "./types";

const products: Product[] = catalog.products;
const money = (value: number) =>
  new Intl.NumberFormat("en-US").format(value) + " ₮";
const categoryIcons = [Camera, Zap, Fingerprint, Flame, Speaker];
const featuredIds = [
  "840098",
  "839764",
  "840102",
  "926114",
  "919067",
  "904450",
  "921874",
  "909438",
];
const featuredProducts = [...products].sort((a, b) => {
  const ai = featuredIds.indexOf(a.id),
    bi = featuredIds.indexOf(b.id);
  return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
});
const hero = products.find((product) => product.id === "840098") || products[0];
const brandNames = [
  ...new Set(products.map((product) => product.brand)),
].sort();
const categoryLabel = (product: Product) =>
  catalog.categories.find((category) =>
    product.categoryIds.includes(category.id),
  )?.name || "Дагалдах хэрэгсэл";
const isConfigurable = (product: Product) =>
  product.options.some((option) => option.values.length > 1);
function readCart(): CartLine[] {
  try {
    const parsed: unknown = JSON.parse(
      localStorage.getItem("express-cctv-cart-v1") || "[]",
    );
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    return parsed.filter((line): line is CartLine => {
      if (
        !line ||
        typeof line !== "object" ||
        !("id" in line) ||
        !("quantity" in line)
      )
        return false;
      if (typeof line.id !== "string" || seen.has(line.id)) return false;
      const product = products.find((product) => product.id === line.id);
      if (
        !product?.available ||
        isConfigurable(product) ||
        !Number.isInteger(line.quantity) ||
        Number(line.quantity) < 1 ||
        Number(line.quantity) > 99
      )
        return false;
      seen.add(line.id);
      return true;
    });
  } catch {
    return [];
  }
}

export default function App() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(0);
  const [brand, setBrand] = useState("");
  const [sort, setSort] = useState("featured");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [visible, setVisible] = useState(8);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [overlay, setOverlay] = useState<
    "cart" | "checkout" | "menu" | "compare" | "contact" | "policy" | null
  >(null);
  const [detail, setDetail] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartLine[]>(readCart);
  const [compare, setCompare] = useState<string[]>([]);
  const [toast, setToast] = useState("");
  useEffect(() => {
    try {
      localStorage.setItem("express-cctv-cart-v1", JSON.stringify(cart));
    } catch {
      /* Cart still works in memory. */
    }
  }, [cart]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(timer);
  }, [toast]);
  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    const result = featuredProducts.filter(
      (product) =>
        (!category || product.categoryIds.includes(category)) &&
        (!brand || product.brand === brand) &&
        (!availableOnly || product.available) &&
        (!normalized ||
          `${product.name} ${product.brand} ${product.id} ${categoryLabel(product)}`
            .toLocaleLowerCase()
            .includes(normalized)),
    );
    if (sort === "price-asc") result.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") result.sort((a, b) => b.price - a.price);
    if (sort === "name")
      result.sort((a, b) => a.name.localeCompare(b.name, "mn"));
    return result;
  }, [query, category, brand, availableOnly, sort]);
  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = cart.reduce(
    (sum, line) =>
      sum +
      (products.find((product) => product.id === line.id)?.price || 0) *
        line.quantity,
    0,
  );
  function browse(id = 0) {
    setCategory(id);
    setVisible(8);
    setOverlay(null);
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
  }
  function reset() {
    setQuery("");
    setCategory(0);
    setBrand("");
    setAvailableOnly(false);
    setSort("featured");
    setVisible(8);
  }
  function addToCart(product: Product) {
    if (!product.available) return;
    if (isConfigurable(product)) {
      setDetail(product);
      return;
    }
    setCart((current) => {
      const existing = current.find((line) => line.id === product.id);
      return existing
        ? current.map((line) =>
            line.id === product.id
              ? { ...line, quantity: Math.min(99, line.quantity + 1) }
              : line,
          )
        : [...current, { id: product.id, quantity: 1 }];
    });
    setToast("Бүтээгдэхүүн сагсанд нэмэгдлээ");
  }
  function changeQuantity(id: string, delta: number) {
    setCart((current) =>
      current
        .map((line) =>
          line.id === id
            ? { ...line, quantity: Math.min(99, line.quantity + delta) }
            : line,
        )
        .filter((line) => line.quantity > 0),
    );
  }
  function toggleCompare(id: string) {
    if (compare.includes(id))
      setCompare((current) => current.filter((value) => value !== id));
    else if (compare.length < 3) setCompare((current) => [...current, id]);
    else setToast("Харьцуулахдаа 3 хүртэл бүтээгдэхүүн сонгоно уу");
  }

  return (
    <>
      <div className="announcement">
        <span>
          <ShieldCheck size={13} /> ТАЙВАН АМЬДРАЛЫН ТЕХНОЛОГИ
        </span>
        <span className="announcement-right">
          2015 оноос таны итгэлт хамтрагч <span className="tiny-dot" />{" "}
          <a href="tel:69936006">6993 6006</a>
        </span>
      </div>
      <header className="header">
        <div className="header-main container">
          <a className="brand" href="#" aria-label="Express CCTV нүүр хуудас">
            <img src="/favicon.svg" alt="" />
            <span>
              EXPRESS
              <span className="brand-bottom">
                CCTV<span className="brand-dot">.</span>
              </span>
            </span>
          </a>
          <form
            className="search"
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              browse(category);
            }}
          >
            <Search size={19} />
            <input
              aria-label="Бүтээгдэхүүн хайх"
              placeholder="Таны хайж буй хамгаалалтын шийдэл…"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setVisible(8);
              }}
            />
            {query && (
              <button
                type="button"
                className="search-clear"
                aria-label="Хайлтыг арилгах"
                onClick={() => setQuery("")}
              >
                <X size={16} />
              </button>
            )}
            <button type="submit" className="search-submit" aria-label="Хайх">
              <ArrowRight size={19} />
            </button>
          </form>
          <a href="tel:69936006" className="header-contact">
            <Headphones size={23} />
            <span>
              <small>Мэргэжлийн зөвлөгөө</small>
              <strong>6993 6006</strong>
            </span>
          </a>
          <div className="header-actions">
            <button
              className="cart-trigger"
              onClick={() => setOverlay("cart")}
              aria-label={`Сагс, ${cartCount} бүтээгдэхүүн`}
            >
              <ShoppingBag size={23} />
              <span className="cart-count">{cartCount}</span>
            </button>
            <button
              className="mobile-menu icon-button"
              aria-label="Цэс нээх"
              onClick={() => setOverlay("menu")}
            >
              <Menu />
            </button>
          </div>
        </div>
        <nav className="navigation container" aria-label="Үндсэн цэс">
          <button className="all-categories" onClick={() => browse()}>
            <Menu size={17} /> Бүх ангилал <ChevronDown size={15} />
          </button>
          <a className="nav-active" href="#catalog" onClick={() => reset()}>
            Бүтээгдэхүүн
          </a>
          <a href="#solutions">Шийдлүүд</a>
          <a href="#about">Бидний тухай</a>
          <button onClick={() => setOverlay("contact")}>Холбоо барих</button>
          <a
            className="nav-project"
            href="mailto:expresscctvs@gmail.com?subject=Төслийн%20үнийн%20санал"
          >
            <span className="tiny-dot" /> Төсөлд үнийн санал авах{" "}
            <ArrowUpRight size={16} />
          </a>
        </nav>
      </header>

      <main>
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
            <button className="hero-product" onClick={() => setDetail(hero)}>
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

        <div className="benefits container">
          {[
            {
              icon: ShieldCheck,
              title: "Дэлхийд танигдсан брэндүүд",
              text: "Чанартай хамгаалалтын технологи",
            },
            {
              icon: Truck,
              title: "Шуурхай хүргэлт",
              text: "Төлбөр баталгаажсанаас хойш 24–72 цаг",
            },
            {
              icon: Headphones,
              title: "Мэргэжлийн зөвлөгөө",
              text: "Танд тохирох шийдлийг хамт олъё",
            },
            {
              icon: Package,
              title: "Нэгдсэн шийдэл",
              text: "Тоног төхөөрөмжөөс суурилуулалт хүртэл",
            },
          ].map((item) => (
            <div className="benefit" key={item.title}>
              <item.icon size={25} strokeWidth={1.5} />
              <span>
                <strong>{item.title}</strong>
                <small>{item.text}</small>
              </span>
            </div>
          ))}
        </div>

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
                  className={`category-card ${category === item.id ? "selected" : ""}`}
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

        <section
          className="catalog-section container"
          id="catalog"
          aria-labelledby="catalog-heading"
        >
          <div className="section-heading">
            <div>
              <div className="eyebrow muted">ӨӨРИЙН ШИЙДЛЭЭ ОЛООРОЙ</div>
              <h2 id="catalog-heading">Ухаалаг сонголт эндээс.</h2>
            </div>
            <span className="collection-count">
              {products.length} бүтээгдэхүүн <span className="tiny-dot" />
            </span>
          </div>
          <div
            className="catalog-tabs"
            role="group"
            aria-label="Бүтээгдэхүүний ангилал"
          >
            <button
              className={category === 0 ? "active" : ""}
              onClick={() => {
                setCategory(0);
                setVisible(8);
              }}
            >
              Бүгд
            </button>
            {catalog.categories.map((item) => (
              <button
                key={item.id}
                className={category === item.id ? "active" : ""}
                onClick={() => {
                  setCategory(item.id);
                  setVisible(8);
                }}
              >
                {item.name === "Туслах бүтээгдхүүн"
                  ? "Дагалдах хэрэгсэл"
                  : item.name}
              </button>
            ))}
          </div>
          <div className="catalog-toolbar">
            <div className="filter-left">
              <button
                className={`filter-button ${filtersOpen ? "active" : ""}`}
                onClick={() => setFiltersOpen(!filtersOpen)}
                aria-expanded={filtersOpen}
              >
                <SlidersHorizontal size={16} /> Шүүлтүүр{" "}
                {(brand || availableOnly) && <span className="filter-dot" />}
              </button>
              <span className="result-count" aria-live="polite">
                {filtered.length} илэрц
              </span>
              {query && (
                <span className="search-chip">
                  “{query}”{" "}
                  <button
                    onClick={() => setQuery("")}
                    aria-label="Хайлтыг арилгах"
                  >
                    <X size={13} />
                  </button>
                </span>
              )}
            </div>
            <label className="sort-label">
              Эрэмбэлэх{" "}
              <select
                value={sort}
                aria-label="Эрэмбэлэх"
                onChange={(event) => setSort(event.target.value)}
              >
                <option value="featured">Санал болгох</option>
                <option value="price-asc">Үнэ: багаас их</option>
                <option value="price-desc">Үнэ: ихээс бага</option>
                <option value="name">Нэр: А–Я</option>
              </select>
            </label>
          </div>
          {filtersOpen && (
            <div className="filter-panel">
              <label>
                Брэнд
                <select
                  aria-label="Брэнд"
                  value={brand}
                  onChange={(event) => {
                    setBrand(event.target.value);
                    setVisible(8);
                  }}
                >
                  <option value="">Бүх брэнд</option>
                  {brandNames.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={availableOnly}
                  onChange={(event) => {
                    setAvailableOnly(event.target.checked);
                    setVisible(8);
                  }}
                />{" "}
                Зөвхөн бэлэн бүтээгдэхүүн
              </label>
              <button className="text-button" onClick={reset}>
                Шүүлтүүр цэвэрлэх <X size={15} />
              </button>
            </div>
          )}
          {filtered.length ? (
            <div className="product-grid">
              {filtered.slice(0, visible).map((product) => (
                <article className="product-card" key={product.id}>
                  <div className="product-image-wrap">
                    <span
                      className={`product-badge ${!product.available ? "unavailable" : ""}`}
                    >
                      {!product.available
                        ? "Дууссан"
                        : product.featured
                          ? "ОНЦЛОХ"
                          : product.brand.includes("HIKVISION")
                            ? "4K SERIES"
                            : "EXPRESS SELECT"}
                    </span>
                    <button
                      aria-label={`${product.name} харьцуулах`}
                      aria-pressed={compare.includes(product.id)}
                      className={`compare-toggle ${compare.includes(product.id) ? "selected" : ""}`}
                      onClick={() => toggleCompare(product.id)}
                    >
                      {compare.includes(product.id) ? (
                        <Check size={16} />
                      ) : (
                        <GitCompareArrows size={16} />
                      )}
                    </button>
                    <button
                      className="product-image-button"
                      onClick={() => setDetail(product)}
                      aria-label={`${product.name} дэлгэрэнгүй`}
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                      />
                      <span className="quick-view">
                        Дэлгэрэнгүй <ArrowUpRight size={15} />
                      </span>
                    </button>
                  </div>
                  <div className="product-info">
                    <span className="product-brand">{product.brand}</span>
                    <button
                      className="product-name"
                      onClick={() => setDetail(product)}
                    >
                      {product.name}
                    </button>
                    <span className="product-category">
                      {categoryLabel(product)}
                    </span>
                    <div className="product-bottom">
                      <div>
                        {isConfigurable(product) && (
                          <small className="from-price">Эхлэх үнэ</small>
                        )}
                        <strong className="product-price">
                          {money(product.price)}
                        </strong>
                      </div>
                      <button
                        className="add-button"
                        disabled={!product.available}
                        onClick={() => addToCart(product)}
                        aria-label={`${product.name} ${isConfigurable(product) ? "тохиргоо үзэх" : "сагсанд нэмэх"}`}
                      >
                        {isConfigurable(product) ? (
                          <ArrowUpRight size={20} />
                        ) : (
                          <Plus size={20} />
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <Search size={35} />
              <h3>Тохирох бүтээгдэхүүн олдсонгүй</h3>
              <p>Хайлтын үг эсвэл шүүлтүүрээ өөрчлөөд үзээрэй.</p>
              <button className="button dark" onClick={reset}>
                Бүх бүтээгдэхүүнийг үзэх
              </button>
            </div>
          )}
          {filtered.length > visible && (
            <div className="load-more">
              <button
                className="button outline"
                onClick={() => setVisible((value) => value + 8)}
              >
                Илүү олон бүтээгдэхүүн <ArrowDown size={17} />
              </button>
              <small>
                {Math.min(visible, filtered.length)} / {filtered.length}{" "}
                бүтээгдэхүүн
              </small>
            </div>
          )}
        </section>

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
            2015<span>ОНООС ХОЙШ</span>
          </div>
          <div className="about-copy">
            <div className="eyebrow muted">ТЕХНОЛОГИОС ИЛҮҮ — ИТГЭЛЦЭЛ</div>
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
            <a className="text-button" href="tel:66166006">
              Бидэнтэй ярилцах <ArrowUpRight size={18} />
            </a>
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
      </main>

      <footer>
        <div className="footer-main container">
          <div className="footer-brand">
            <a href="#" className="brand">
              <img src="/favicon.svg" alt="" />
              <span>
                EXPRESS
                <span className="brand-bottom">
                  CCTV<span className="brand-dot">.</span>
                </span>
              </span>
            </a>
            <p>
              Аюулгүй орчин.
              <br />
              Амар тайван амьдрал.
            </p>
            <span className="footer-status">
              <i /> ХАМГААЛАЛТ ТАСРАЛТГҮЙ
            </span>
          </div>
          <div className="footer-column">
            <h3>Бүтээгдэхүүн</h3>
            {catalog.categories.map((item) => (
              <button key={item.id} onClick={() => browse(item.id)}>
                {item.name}
              </button>
            ))}
          </div>
          <div className="footer-column">
            <h3>Тусламж, мэдээлэл</h3>
            <a href="#about">Бидний тухай</a>
            <a href="#solutions">Хамгаалалтын шийдлүүд</a>
            <button onClick={() => setOverlay("policy")}>
              Хүргэлт, үйлчилгээний нөхцөл
            </button>
            <button onClick={() => setOverlay("contact")}>Холбоо барих</button>
          </div>
          <div className="footer-column footer-contact">
            <h3>Хамтдаа шийдлээ олъё.</h3>
            <a href="tel:69936006" className="footer-phone">
              6993 6006 <ArrowUpRight size={21} />
            </a>
            <a href="tel:66166006" className="footer-phone">
              6616 6006 <ArrowUpRight size={21} />
            </a>
            <a href="mailto:expresscctvs@gmail.com">expresscctvs@gmail.com</a>
          </div>
        </div>
        <div className="footer-bottom container">
          <span>
            © {new Date().getFullYear()} Express CCTV. Бүх эрх хуулиар
            хамгаалагдсан.
          </span>
          <span>SMART SECURITY. EVERY DAY.</span>
        </div>
      </footer>

      {compare.length > 0 && (
        <div className="compare-bar">
          <span>
            <GitCompareArrows size={19} />
            <strong>{compare.length}</strong> бүтээгдэхүүн сонгосон
          </span>
          <button
            disabled={compare.length < 2}
            onClick={() => setOverlay("compare")}
          >
            Харьцуулах <ArrowRight size={16} />
          </button>
          <button
            className="icon-button"
            aria-label="Харьцуулалтыг цэвэрлэх"
            onClick={() => setCompare([])}
          >
            <X size={19} />
          </button>
        </div>
      )}
      {toast && (
        <div className="toast" role="status">
          <CircleCheck size={19} />
          {toast}
        </div>
      )}

      {detail && (
        <Modal
          title="Бүтээгдэхүүний дэлгэрэнгүй"
          onClose={() => setDetail(null)}
        >
          <div className="product-detail">
            <div className="detail-image">
              <img src={detail.image} alt={detail.name} />
            </div>
            <div>
              <span className="eyebrow muted">{detail.brand}</span>
              <h3>{detail.name}</h3>
              <span className="detail-id">Барааны код: {detail.id}</span>
              <p className="detail-price">
                {money(detail.price)}
                {isConfigurable(detail) && <small>эхлэх үнэ</small>}
              </p>
              <p className="detail-availability">
                <span
                  className={detail.available ? "stock-dot" : "stock-dot out"}
                />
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
                    Сонголтоос хамаарч үнэ өөрчлөгдөнө. Тохирох хувилбар, эцсийн
                    үнийг эх сайтаас шалгана уу.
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
                  onClick={() => addToCart(detail)}
                >
                  <ShoppingBag size={17} /> Сагсанд нэмэх
                </button>
              )}
              <p className="fine-print">
                Үнэ, үлдэгдэл нь expresscctv.mn сайтын нийтэлсэн мэдээлэл.
                Худалдан авахаас өмнө баталгаажуулна уу.
              </p>
              <a className="text-button" href="tel:69936006">
                <Phone size={16} /> Мэргэжлийн зөвлөгөө авах
              </a>
            </div>
          </div>
        </Modal>
      )}

      {overlay === "cart" && (
        <Modal
          title={`Таны сагс (${cartCount})`}
          drawer
          onClose={() => setOverlay(null)}
        >
          {cart.length ? (
            <>
              <div className="cart-lines">
                {cart.map((line) => {
                  const product = products.find(
                    (product) => product.id === line.id,
                  )!;
                  return (
                    <div className="cart-line" key={line.id}>
                      <img src={product.image} alt={product.name} />
                      <div>
                        <span className="product-brand">{product.brand}</span>
                        <h3>{product.name}</h3>
                        <strong>{money(product.price)}</strong>
                        <div className="quantity">
                          <button
                            aria-label={`${product.name} тоог хасах`}
                            onClick={() => changeQuantity(line.id, -1)}
                          >
                            <Minus size={13} />
                          </button>
                          <span>{line.quantity}</span>
                          <button
                            aria-label={`${product.name} тоог нэмэх`}
                            disabled={line.quantity >= 99}
                            onClick={() => changeQuantity(line.id, 1)}
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                      </div>
                      <button
                        className="icon-button remove-line"
                        aria-label={`${product.name} устгах`}
                        onClick={() =>
                          setCart((current) =>
                            current.filter((value) => value.id !== line.id),
                          )
                        }
                      >
                        <X size={16} />
                      </button>
                    </div>
                  );
                })}
              </div>
              <div className="cart-summary">
                <div>
                  <span>Барааны дүн</span>
                  <strong>{money(subtotal)}</strong>
                </div>
                <p>
                  Хүргэлтийн үнэ, үлдэгдэл, эцсийн дүнг захиалгын өмнө
                  баталгаажуулна.
                </p>
                <button
                  className="button primary"
                  onClick={() => setOverlay("checkout")}
                >
                  Захиалгын тойм <ArrowRight size={17} />
                </button>
                <button
                  className="text-button"
                  onClick={() => setOverlay(null)}
                >
                  Үргэлжлүүлэн үзэх <ArrowRight size={16} />
                </button>
              </div>
            </>
          ) : (
            <div className="empty-state">
              <ShoppingBag size={42} />
              <h3>Сагс тань хоосон байна</h3>
              <p>Өөрт тохирох хамгаалалтын шийдлээ сонгоорой.</p>
              <button className="button primary" onClick={() => browse()}>
                Бүтээгдэхүүн үзэх <ArrowRight size={17} />
              </button>
            </div>
          )}
        </Modal>
      )}

      {overlay === "checkout" && (
        <Modal title="Захиалгын тойм" onClose={() => setOverlay(null)}>
          <Checkout cart={cart} products={products} />
        </Modal>
      )}

      {overlay === "compare" && (
        <Modal title="Бүтээгдэхүүн харьцуулах" onClose={() => setOverlay(null)}>
          <div className="comparison">
            {compare.map((id) => {
              const product = products.find((item) => item.id === id)!;
              return (
                <div key={id}>
                  <img src={product.image} alt={product.name} />
                  <span className="product-brand">{product.brand}</span>
                  <h3>{product.name}</h3>
                  <strong className="product-price">
                    {money(product.price)}
                  </strong>
                  <dl>
                    <dt>Ангилал</dt>
                    <dd>{categoryLabel(product)}</dd>
                    <dt>Нийтэлсэн төлөв</dt>
                    <dd>{product.available ? "Бэлэн" : "Дууссан"}</dd>
                    <dt>Хувилбар</dt>
                    <dd>
                      {product.options.length
                        ? product.options
                            .map((item) => item.values.join(", "))
                            .join(" / ")
                        : "Нэг хувилбар"}
                    </dd>
                  </dl>
                  <button
                    className="button outline"
                    onClick={() => {
                      setOverlay(null);
                      setDetail(product);
                    }}
                  >
                    Дэлгэрэнгүй <ArrowUpRight size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        </Modal>
      )}

      {overlay === "contact" && (
        <Modal title="Хамтдаа шийдлээ олъё" onClose={() => setOverlay(null)}>
          <div className="contact-modal">
            <p>
              Камер, тоног төхөөрөмжийн сонголт, суурилуулалт болон төслийн
              талаар бидэнтэй холбогдоорой.
            </p>
            <a href="tel:69936006">
              <Phone />
              <span>
                <small>Зөвлөгөө, борлуулалт</small>
                <strong>6993 6006</strong>
              </span>
              <ArrowUpRight />
            </a>
            <a href="tel:66166006">
              <Headphones />
              <span>
                <small>Нэмэлт утас</small>
                <strong>6616 6006</strong>
              </span>
              <ArrowUpRight />
            </a>
            <a href="mailto:expresscctvs@gmail.com">
              <Mail />
              <span>
                <small>И-мэйл</small>
                <strong>expresscctvs@gmail.com</strong>
              </span>
              <ArrowUpRight />
            </a>
          </div>
        </Modal>
      )}
      {overlay === "policy" && (
        <Modal
          title="Хүргэлт, үйлчилгээний нөхцөл"
          onClose={() => setOverlay(null)}
        >
          <div className="policy-content">
            <h3>
              <Truck size={20} /> Хүргэлт
            </h3>
            <p>
              Төлбөр баталгаажсанаас хойш 24–72 цагт хүргэнэ. Хүргэлт хийх үед
              утсаа нээлттэй байлгаж, хаяг дээрээ байх шаардлагатай. Хамрах бүс,
              хүргэлтийн төлбөрийг захиалгын өмнө утсаар баталгаажуулна уу.
            </p>
            <h3>
              <ShieldCheck size={20} /> Буцаалт, солилт
            </h3>
            <p>
              Бараа буцаах, солих хүсэлтээ 72 цагийн дотор худалдан авсан
              салбарт гаргана. Тооцооны хуудас эсвэл И-баримттай, дахин
              худалдаалах боломжтой шинэ бараа байх шаардлагатай.
            </p>
            <a
              className="text-button"
              href="https://expresscctv.mn"
              target="_blank"
              rel="noreferrer"
            >
              Эх сайтын нөхцөлтэй танилцах <ExternalLink size={16} />
            </a>
          </div>
        </Modal>
      )}
      {overlay === "menu" && (
        <Modal title="Цэс" drawer onClose={() => setOverlay(null)}>
          <div className="mobile-navigation">
            <button onClick={() => browse()}>
              Бүх бүтээгдэхүүн <ChevronRight size={18} />
            </button>
            {catalog.categories.map((item) => (
              <button key={item.id} onClick={() => browse(item.id)}>
                {item.name}
                <ChevronRight size={18} />
              </button>
            ))}
            <a href="#solutions" onClick={() => setOverlay(null)}>
              Шийдлүүд <ArrowUpRight size={18} />
            </a>
            <a href="#about" onClick={() => setOverlay(null)}>
              Бидний тухай <ArrowUpRight size={18} />
            </a>
            <a href="tel:69936006">
              6993 6006 <Phone size={18} />
            </a>
          </div>
        </Modal>
      )}
    </>
  );
}
