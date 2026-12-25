import React from "react";

interface Props {
  word: string;
  char: string;
}

/** Word with the shared character emphasized. */
const Word: React.FC<Props> = ({ word, char }) => (
  <>
    {Array.from(word).map((c, i) => (
      <tspan
        key={i}
        fontWeight={c === char ? 900 : 700}
        className={c === char ? "fill-hongbao-orange-600!" : "fill-gray-900!"}
      >
        {c}
      </tspan>
    ))}
  </>
);

export default Word;
