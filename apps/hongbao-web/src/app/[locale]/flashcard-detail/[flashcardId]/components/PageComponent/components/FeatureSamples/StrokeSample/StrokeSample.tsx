import HanziPractice, {
  type TPracticeMode,
} from "@/components/HanziPractice/HanziPractice";
import { SAMPLE_WORD } from "@/app/[locale]/flashcard-detail/[flashcardId]/components/PageComponent/components/FeatureSamples/sampleData";

interface Props {
  mode: TPracticeMode;
}

/**
 * The shared stroke coach on the sample word: "watch" animates the strokes,
 * "write" shows the tracing grid. It only needs the characters themselves.
 */
const StrokeSample: React.FC<Props> = ({ mode }) => (
  <div className="mx-auto! h-full! max-w-[300px]!">
    <HanziPractice text={SAMPLE_WORD.word} mode={mode} />
  </div>
);

export default StrokeSample;
