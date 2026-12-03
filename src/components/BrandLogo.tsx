export default function BrandLogo() {
  return (
    <span className="brand-logo">
      <img
        className="brand-camera"
        src="/express-cctv-camera.jpg"
        width={40}
        height={40}
        alt="Express CCTV"
      />
      <span className="brand-wordmark" aria-hidden="true">
        EXPRESS<strong>CCTV</strong>
      </span>
    </span>
  );
}
