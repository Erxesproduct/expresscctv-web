import { useEffect, useMemo, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import HomePage from "./pages/HomePage";
import AboutPage from "./pages/AboutPage";
import ProductPage from "./pages/ProductPage";
import ProductCard from "./components/ProductCard";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Camera,
  ChevronRight,
  CircleCheck,
  Fingerprint,
  GitCompareArrows,
  Headphones,
  House,
  Menu,
  Minus,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Truck,
  X,
  Zap,
  Mail,
  ExternalLink,
  Percent,
} from "lucide-react";
import catalog from "./data/catalog.json";
import Modal from "./components/Modal";
import Checkout from "./components/Checkout";
import type { CartLine, Product } from "./types";

const products: Product[] = catalog.products;
const money = (value: number) =>
  new Intl.NumberFormat("en-US").format(value) + " ₮";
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
  const location = useLocation();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const category = Number(params.get("category")) || 0;
  const saleOnly = params.get("sale") === "1";
  const isCatalog = /^\/products\/?$/.test(location.pathname);
  const detail = products.find(
    (product) => location.pathname === "/products/" + product.id,
  );
  const [query, setQuery] = useState(() => params.get("q") || "");
  useEffect(() => {
    setQuery(new URLSearchParams(location.search).get("q") || "");
  }, [location.search]);
  useEffect(() => {
    document.title = detail
      ? detail.name + " — Express CCTV"
      : isCatalog
        ? "Бүтээгдэхүүн — Express CCTV"
        : location.pathname === "/about"
          ? "Бидний тухай — Express CCTV"
          : "Express CCTV — Тайван амьдралын технологи";
    if (location.hash)
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname, location.hash, detail, isCatalog]);
  function setCategory(id: number) {
    const next = new URLSearchParams(params);
    if (id) next.set("category", String(id));
    else next.delete("category");
    setParams(next);
  }
  const [brand, setBrand] = useState("");
  const [sort, setSort] = useState("featured");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [visible, setVisible] = useState(8);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [overlay, setOverlay] = useState<
    "cart" | "checkout" | "menu" | "compare" | "contact" | "policy" | null
  >(null);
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
        (!saleOnly ||
          Boolean(
            product.originalPrice && product.originalPrice > product.price,
          )) &&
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
  }, [query, category, brand, availableOnly, sort, saleOnly]);
  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = cart.reduce(
    (sum, line) =>
      sum +
      (products.find((product) => product.id === line.id)?.price || 0) *
        line.quantity,
    0,
  );
  function browse(id = 0) {
    setQuery("");
    setBrand("");
    setAvailableOnly(false);
    setSort("featured");
    setVisible(8);
    setOverlay(null);
    navigate(id ? "/products?category=" + id : "/products");
  }
  function searchProducts() {
    setVisible(8);
    setOverlay(null);
    navigate(
      "/products" +
        (query.trim() ? "?q=" + encodeURIComponent(query.trim()) : ""),
    );
  }
  function setDetail(product: Product | null) {
    setOverlay(null);
    navigate(product ? "/products/" + product.id : "/products");
  }
  function goHome() {
    setOverlay(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function reset() {
    setQuery("");
    navigate("/products");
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
      <header className="header">
        <div className="header-main container">
          <Link
            className="brand"
            to="/"
            onClick={goHome}
            aria-label="Express CCTV нүүр хуудас"
          >
            <img src="/favicon.svg" alt="" />
            <span>
              EXPRESS
              <span className="brand-bottom">
                CCTV<span className="brand-dot">.</span>
              </span>
            </span>
          </Link>
          <form
            className="search"
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              searchProducts();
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
          <Link
            to="/"
            onClick={goHome}
            className={
              location.pathname === "/" ? "nav-active home-link" : "home-link"
            }
            aria-current={location.pathname === "/" ? "page" : undefined}
          >
            <House size={15} /> Нүүр
          </Link>
          <Link
            to="/products"
            className={isCatalog || detail ? "nav-active" : ""}
            aria-current={isCatalog ? "page" : undefined}
          >
            Бүтээгдэхүүн
          </Link>
          <Link
            to="/about"
            className={
              location.pathname === "/about"
                ? "nav-active about-link"
                : "about-link"
            }
            aria-current={location.pathname === "/about" ? "page" : undefined}
          >
            Бидний тухай
          </Link>
          <span className="nav-divider" />
          <Link className="product-shortcut" to="/products?category=282128">
            <Camera size={14} /> Хяналтын камер
          </Link>
          <Link className="product-shortcut" to="/products?category=282132">
            <Zap size={14} /> Дагалдах хэрэгсэл
          </Link>
          <Link className="product-shortcut" to="/products?category=331384">
            <Fingerprint size={14} /> Нэвтрэх систем
          </Link>
          <Link className="sale-shortcut" to="/products?sale=1">
            <Percent size={14} /> Хямдрал
          </Link>
          <button className="nav-contact" onClick={() => setOverlay("contact")}>
            Холбоо барих <ArrowUpRight size={14} />
          </button>
        </nav>
      </header>

      <main>
        {location.pathname === "/" ? (
          <HomePage
            products={products}
            compare={compare}
            onCompare={toggleCompare}
            onAdd={addToCart}
            onDetail={setDetail}
          />
        ) : location.pathname === "/about" ? (
          <AboutPage />
        ) : isCatalog ? (
          <section
            className="catalog-section container"
            id="catalog"
            aria-labelledby="catalog-heading"
          >
            <div className="catalog-breadcrumb">
              <Link to="/">Нүүр</Link>
              <ChevronRight size={12} />
              <span>Бүтээгдэхүүн</span>
            </div>
            <div className="section-heading">
              <div>
                <div className="eyebrow muted">ӨӨРИЙН ШИЙДЛЭЭ ОЛООРОЙ</div>
                <h1 id="catalog-heading">
                  {saleOnly ? "Хямдарсан бүтээгдэхүүн" : "Бүтээгдэхүүн"}
                </h1>
                <p className="catalog-intro">
                  Камер, тоног төхөөрөмж, хамгаалалтын шийдлээ нэг дороос.
                </p>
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
            {saleOnly && (
              <div className="sale-filter-banner">
                <span>Хямдарсан үнэтэй {filtered.length} бүтээгдэхүүн</span>
                <button onClick={reset}>
                  Бүх бүтээгдэхүүн <X size={14} />
                </button>
              </div>
            )}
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
                  <ProductCard
                    key={product.id}
                    product={product}
                    compared={compare.includes(product.id)}
                    onCompare={toggleCompare}
                    onAdd={addToCart}
                  />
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
        ) : detail ? (
          <section className="product-page container">
            <div className="catalog-breadcrumb">
              <Link to="/">Нүүр</Link>
              <ChevronRight size={12} />
              <Link to="/products">Бүтээгдэхүүн</Link>
              <ChevronRight size={12} />
              <span>{detail.id}</span>
            </div>
            <ProductPage detail={detail} onAdd={addToCart} />
            <Link className="text-button back-to-products" to="/products">
              Бүх бүтээгдэхүүн рүү <ArrowRight size={16} />
            </Link>
          </section>
        ) : (
          <section className="empty-state">
            <h1>Бүтээгдэхүүн олдсонгүй</h1>
            <Link className="button primary" to="/products">
              Бүх бүтээгдэхүүн үзэх
            </Link>
          </section>
        )}
      </main>

      <footer>
        <div className="footer-main container">
          <div className="footer-brand">
            <a href="/" className="brand">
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
            <Link to="/about">Бидний тухай</Link>
            <a href="/#solutions">Хамгаалалтын шийдлүүд</a>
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
            <button
              onClick={() => {
                goHome();
                navigate("/");
              }}
            >
              Нүүр <House size={18} />
            </button>
            <Link to="/products?sale=1" onClick={() => setOverlay(null)}>
              Хямдрал <Percent size={18} />
            </Link>
            <button onClick={() => browse()}>
              Бүх бүтээгдэхүүн <ChevronRight size={18} />
            </button>
            {catalog.categories.map((item) => (
              <button key={item.id} onClick={() => browse(item.id)}>
                {item.name}
                <ChevronRight size={18} />
              </button>
            ))}
            <a href="/#solutions" onClick={() => setOverlay(null)}>
              Шийдлүүд <ArrowUpRight size={18} />
            </a>
            <Link to="/about" onClick={() => setOverlay(null)}>
              Бидний тухай <ArrowUpRight size={18} />
            </Link>
            <a href="tel:69936006">
              6993 6006 <Phone size={18} />
            </a>
          </div>
        </Modal>
      )}
    </>
  );
}
