import { PenNibIcon } from "@phosphor-icons/react";

interface Props {
  /** Diameter in px. */
  size?: number;
}

/**
 * Fountain-pen byline avatar shown next to every post's publisher name. The
 * white disc keeps the red nib visible on both light cards and the red
 * article header.
 */
const PublisherAvatar: React.FC<Props> = ({ size = 20 }) => {
  return (
    <span
      aria-hidden
      className="inline-flex! shrink-0! items-center! justify-center! rounded-full! bg-white! text-hongbao-red-600! ring-1! ring-black/5!"
      style={{ width: size, height: size }}
    >
      <PenNibIcon size={Math.round(size * 0.6)} weight="fill" />
    </span>
  );
};

export default PublisherAvatar;
