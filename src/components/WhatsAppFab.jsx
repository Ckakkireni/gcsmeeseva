import { COMPANY } from "../data/company";
import { whatsappChatUrl } from "../utils/whatsapp";

export default function WhatsAppFab() {
  const waUrl = whatsappChatUrl(`Hello ${COMPANY.shortName}, I need assistance.`);
  return (
    <a
      className="whatsapp-fab"
      href={waUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      title="Chat on WhatsApp"
    >
      WhatsApp
    </a>
  );
}