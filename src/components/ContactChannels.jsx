import { COMPANY } from "../data/company";
import { whatsappChatUrl } from "../utils/whatsapp";

export default function ContactChannels({ className = "contact-channels", compact = false, onDark = false }) {
  const waUrl = whatsappChatUrl(`Hello ${COMPANY.shortName}, I need help with a service.`);
  const outlineClass = onDark ? "btn btn-outline btn-on-dark" : "btn btn-outline";
  return (
    <div className={className}>
      <a className="btn btn-whatsapp" href={waUrl} target="_blank" rel="noopener noreferrer">
        WhatsApp
      </a>
      <a className={outlineClass} href={COMPANY.mapsUrl} target="_blank" rel="noopener noreferrer">
        Get directions
      </a>
      {!compact ? (
        <a className={outlineClass} href={`tel:${COMPANY.phoneTel}`}>
          Call {COMPANY.phone}
        </a>
      ) : null}
    </div>
  );
}