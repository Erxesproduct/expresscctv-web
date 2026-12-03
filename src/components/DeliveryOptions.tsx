import { useState } from "react";
import { MapPin, PackageCheck, Truck } from "lucide-react";

export default function DeliveryOptions() {
  const [mode, setMode] = useState("delivery");
  return (
    <section className="checkout-section" aria-labelledby="delivery-heading">
      <div className="checkout-section-title">
        <h3 id="delivery-heading">Бараа хүлээн авах</h3>
        <span className="pending-badge">Утсаар баталгаажуулна</span>
      </div>
      <fieldset className="delivery-options">
        <legend className="sr-only">Хүлээн авах хүсэлт</legend>
        <label className={mode === "delivery" ? "selected" : ""}>
          <input
            type="radio"
            name="delivery"
            value="delivery"
            checked={mode === "delivery"}
            onChange={() => setMode("delivery")}
          />
          <Truck size={20} />
          <span>
            <strong>Хүргэлтээр авах</strong>
            <small>Хамрах бүс, үнэ лавлах</small>
          </span>
        </label>
        <label className={mode === "pickup" ? "selected" : ""}>
          <input
            type="radio"
            name="delivery"
            value="pickup"
            checked={mode === "pickup"}
            onChange={() => setMode("pickup")}
          />
          <PackageCheck size={20} />
          <span>
            <strong>Өөрөө очиж авах</strong>
            <small>Хаяг, цагийг тохирох</small>
          </span>
        </label>
      </fieldset>
      <div className="delivery-estimate">
        <span>
          {mode === "delivery" ? "Хүргэлтийн төлбөр" : "Хүлээн авах байршил"}
        </span>
        <strong>
          {mode === "delivery" ? "Баталгаажуулна" : "Утсаар тохирно"}
        </strong>
      </div>
      <p className="checkout-note">
        <MapPin size={14} />
        {mode === "delivery"
          ? "Хүргэлт төлбөр баталгаажсанаас хойш 24–72 цагт хийгдэнэ. Хамрах бүс, төлбөрийг хаягаас хамаарч зөвлөхтэй тохирно. Барааны дүнд хүргэлт ороогүй."
          : "Бараа бэлэн эсэх, очих хаяг, ажиллах цагийг зөвлөхтэй урьдчилан тохирно уу. Энэ сонголт нь захиалга эсвэл цагийн баталгаажуулалт болохгүй."}
      </p>
    </section>
  );
}
