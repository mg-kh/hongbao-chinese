import React from "react";

/**
 * Placeholder for posts without a cover: a diagonal brand-red gradient with a
 * soft dot pattern on top (dots fade out toward the bottom-right). Fills its
 * parent, the cover box, which must be `relative` and sized.
 */
const CoverFallback: React.FC = () => {
  return (
    <div className="absolute! inset-0! bg-linear-to-br! from-hongbao-red-500! via-hongbao-red-700! to-hongbao-red-900! dark:brightness-75!">
      <div className="absolute! inset-0! bg-[radial-gradient(rgba(255,255,255,0.28)_1.5px,transparent_1.5px)]! bg-size-[16px_16px]! mask-[linear-gradient(135deg,black,transparent_85%)]! transition-transform! duration-700! ease-out! group-hover:scale-[1.04]!" />
    </div>
  );
};

export default CoverFallback;
