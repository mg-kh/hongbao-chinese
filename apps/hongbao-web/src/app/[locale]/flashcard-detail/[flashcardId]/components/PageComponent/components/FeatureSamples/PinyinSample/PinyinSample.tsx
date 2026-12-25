import { Text } from "@mantine/core";
import SampleSpeaker from "@/app/[locale]/flashcard-detail/[flashcardId]/components/PageComponent/components/FeatureSamples/SampleSpeaker/SampleSpeaker";
import { SAMPLE_LANG_TAG, SAMPLE_TONE_CLASS, SAMPLE_WORD } from "@/app/[locale]/flashcard-detail/[flashcardId]/components/PageComponent/components/FeatureSamples/sampleData";

const meaningClass = "text-[20px]! leading-normal! text-gray-900!";

/** Tone-colored word + pinyin and both meanings, like a card's back. */
const PinyinSample = () => (
  <div className="flex! h-full! flex-col! justify-center! gap-4!">
    <div className="flex! items-center! justify-center! gap-3!">
      <div className="flex! flex-col! items-center! gap-1.5!">
        <span lang="zh" className="text-5xl! font-bold! leading-none!">
          {SAMPLE_WORD.syllables.map((s) => (
            <span key={s.hanzi} className={SAMPLE_TONE_CLASS[s.tone]}>
              {s.hanzi}
            </span>
          ))}
        </span>
        <span className="text-lg!">
          {SAMPLE_WORD.syllables.map((s, i) => (
            <span key={s.hanzi} className={SAMPLE_TONE_CLASS[s.tone]}>
              {i > 0 && " "}
              {s.pinyin}
            </span>
          ))}
        </span>
      </div>
      <SampleSpeaker />
    </div>

    <div className="divide-y! divide-gray-100! rounded-xl! bg-surface! px-4! ring-1! ring-gray-100!">
      {[
        { tag: "EN", lang: "en", text: SAMPLE_WORD.meaningEn },
        { tag: "MM", lang: "my", text: SAMPLE_WORD.meaningMm },
      ].map((m) => (
        <div key={m.tag} className="flex! items-start! gap-3! py-3!">
          <span className={`mt-[0.45em]! ${SAMPLE_LANG_TAG}`}>{m.tag}</span>
          <Text lang={m.lang} className={meaningClass}>
            {m.text}
          </Text>
        </div>
      ))}
    </div>
  </div>
);

export default PinyinSample;
