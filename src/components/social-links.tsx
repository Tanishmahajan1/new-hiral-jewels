import { FaFacebookF, FaInstagram, FaWhatsapp, FaYoutube } from "react-icons/fa6";

type SocialLinksProps = {
  instagram?: string;
  facebook?: string;
  youtube?: string;
  whatsappHref?: string;
  variant?: "bar" | "footer" | "contact" | "menu";
};

// Only https links are rendered, so a bad stored value can never become a script URL.
const safeLink = (value?: string) => {
  const url = (value ?? "").trim();
  return url.startsWith("https://") ? url : "";
};

export function SocialLinks({ instagram, facebook, youtube, whatsappHref, variant = "footer" }: SocialLinksProps) {
  const items = [
    { key: "instagram", label: "Instagram", href: safeLink(instagram), Icon: FaInstagram },
    { key: "facebook", label: "Facebook", href: safeLink(facebook), Icon: FaFacebookF },
    { key: "whatsapp", label: "WhatsApp", href: safeLink(whatsappHref), Icon: FaWhatsapp },
    { key: "youtube", label: "YouTube", href: safeLink(youtube), Icon: FaYoutube },
  ].filter((item) => item.href);

  if (!items.length) return null;

  return (
    <ul className={`ws-social ws-social-${variant}`} aria-label="Hiral Jewels social media">
      {items.map(({ key, label, href, Icon }) => (
        <li key={key}>
          <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`Hiral Jewels on ${label}`} title={label}>
            <Icon aria-hidden="true" focusable="false" />
          </a>
        </li>
      ))}
    </ul>
  );
}
