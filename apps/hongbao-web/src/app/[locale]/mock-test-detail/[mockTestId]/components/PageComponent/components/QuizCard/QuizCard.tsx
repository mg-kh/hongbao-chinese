import { MockTestTypeIcon } from "@/components/icons/productTypeIcons";
import ProductCard from "@/components/ProductCard/ProductCard";
import { TMockTestDetailQuiz } from "@/hooks/global-data-fetching/useMockTestDetail";
import React from "react";

interface Props {
  quiz: TMockTestDetailQuiz;
}

/** One old question set included in the mock test - overview only, no content. */
const QuizCard: React.FC<Props> = ({ quiz }) => (
  <ProductCard
    title={quiz.title}
    description={quiz.description}
    icon={MockTestTypeIcon}
    tileClass="bg-hongbao-gold-50! text-hongbao-gold-700!"
  />
);

export default QuizCard;
