import { useState } from "react";
import { resolveServiceIcon } from "../../data/serviceIconMap.js";
import { resolveTileImage } from "../../data/serviceTileImages.js";

export default function ServiceTileIcon({ slug, groupId }) {
  const imageSrc = resolveTileImage(slug, groupId);
  const [imageFailed, setImageFailed] = useState(false);
  const { Icon, tone } = resolveServiceIcon(slug, groupId);

  if (!imageFailed) {
    return (
      <span className="service-tile-art" aria-hidden>
        <img
          className="service-tile-img"
          src={imageSrc}
          alt=""
          width={72}
          height={72}
          loading="lazy"
          decoding="async"
          onError={() => setImageFailed(true)}
        />
      </span>
    );
  }

  return (
    <span className={`service-tile-icon service-tile-icon--${tone}`} aria-hidden>
      <Icon size={28} strokeWidth={1.75} />
    </span>
  );
}