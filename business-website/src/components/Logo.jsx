export default function Logo({ className = "h-12 w-12", alt = "PickyPal" }) {
  return (
    <img
      src="/logo.png"
      alt={alt}
      className={`${className} rounded-2xl object-contain shadow-lg shadow-brand/25`}
    />
  );
}
