import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Camera,
  ChevronRight,
  Mail,
  Phone,
  ShieldCheck,
  Wrench,
  Zap,
} from "lucide-react";

export default function AboutPage() {
  return (
    <div className="company-page container">
      <div className="catalog-breadcrumb">
        <Link to="/">Нүүр</Link>
        <ChevronRight size={12} />
        <span>Бидний тухай</span>
      </div>
      <section className="company-intro" aria-labelledby="company-heading">
        <div className="company-intro-copy">
          <div className="eyebrow">EXPRESS CCTV · 2015 ОНООС ХОЙШ</div>
          <h1 id="company-heading">Бидний тухай</h1>
          <h2>
            Таны итгэл.
            <br />
            Бидний хариуцлага.
          </h2>
          <p>
            Бид 2015 оноос хяналтын камер, дагалдах бүтээгдэхүүний худалдаа,
            угсралт суурилуулалт, холбоо дохиоллын чиглэлээр ажиллаж байна.
          </p>
          <p>
            Гэр, бизнес, байгууллагын хэрэгцээнд тохирох тоног төхөөрөмж,
            хамгаалалтын шийдлийг санал болгож, сонголтоос суурилуулалт хүртэл
            хамтран ажиллана.
          </p>
          <Link className="button primary" to="/products">
            Бүтээгдэхүүнтэй танилцах <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="company-year">
          <ShieldCheck size={42} strokeWidth={1.2} />
          <span>БИДНИЙ ЭХЛЭЛ</span>
          <strong>2015</strong>
          <b>ОНООС ХОЙШ</b>
          <p>
            Хамгаалалтын технологи,
            <br />
            угсралт суурилуулалтын туршлага.
          </p>
        </div>
      </section>
      <section className="company-history" aria-labelledby="history-heading">
        <div className="eyebrow muted">БИДНИЙ ЗАМНАЛ</div>
        <h2 id="history-heading">Туршлагаар баталгаажсан шийдэл.</h2>
        <div className="history-grid">
          <article>
            <span>2015</span>
            <h3>Хамгаалалтаас эхэлсэн.</h3>
            <p>
              Хяналтын камер, дагалдах бүтээгдэхүүний худалдаа, угсралт
              суурилуулалт, холбоо дохиоллын чиглэлээр үйл ажиллагаагаа
              эхлүүлсэн.
            </p>
          </article>
          <article>
            <span>2023</span>
            <h3>Илүү өргөн хүрээнд.</h3>
            <p>
              Барилгын цахилгаан, холбооны ажил, хот, хөдөө орон нутгийн
              камержуулалт, гэрэлтүүлгийн ажлуудыг хийж гүйцэтгэсэн.
            </p>
          </article>
        </div>
      </section>
      <section className="company-services" aria-labelledby="services-heading">
        <div>
          <div className="eyebrow muted">БИДНИЙ ХИЙДЭГ АЖИЛ</div>
          <h2 id="services-heading">Технологиос хэрэгжүүлэлт хүртэл.</h2>
        </div>
        <div className="service-chips">
          <span>
            <Camera size={19} /> Хяналтын камер
          </span>
          <span>
            <Wrench size={19} /> Угсралт, суурилуулалт
          </span>
          <span>
            <Zap size={19} /> Цахилгаан, холбоо
          </span>
          <span>
            <ShieldCheck size={19} /> Хамгаалалтын систем
          </span>
        </div>
      </section>
      <section className="company-contact">
        <div>
          <span className="eyebrow">ХАМТДАА ШИЙДЛЭЭ ОЛЪЁ</span>
          <h2>Төсөл, хэрэгцээгээ бидэнтэй ярилцаарай.</h2>
        </div>
        <div>
          <a href="tel:69936006">
            <Phone size={17} /> 6993 6006 <ArrowUpRight size={17} />
          </a>
          <a href="mailto:expresscctvs@gmail.com">
            <Mail size={17} /> expresscctvs@gmail.com <ArrowUpRight size={17} />
          </a>
        </div>
      </section>
    </div>
  );
}
