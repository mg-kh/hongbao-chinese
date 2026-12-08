import { Text } from "@mantine/core";
import SampleSpeaker from "@/app/[locale]/flashcard-detail/[flashcardId]/components/PageComponent/components/FeatureSamples/SampleSpeaker/SampleSpeaker";
import { SAMPLE_EXAMPLE, SAMPLE_LANG_TAG } from "@/app/[locale]/flashcard-detail/[flashcardId]/components/PageComponent/components/FeatureSamples/sampleData";

/** One example sentence with the word highlighted, like a card's back. */
const ExampleSample = () => (
  <div className="flex! h-full! items-center!">
    <div className="flex! w-full! gap-3! rounded-xl! bg-surface! p-4! ring-1! ring-gray-100!">
      <span className="mt-0.5! flex! h-6! w-6! shrink-0! items-center! justify-center! rounded-full! bg-hongbao-red-50! text-xs! font-bold! text-hongbao-red-600! dark:text-night-red!">
        1
      </span>

      <div className="min-w-0! flex-1!">
        <div className="flex! items-start! justify-between! gap-3!">
          <Text
            lang="zh"
            className="text-[17px]! font-medium! leading-relaxed! text-gray-900!"
          >
            {SAMPLE_EXAMPLE.before}
            <mark className="rounded-md! bg-hongbao-gold-100! px-0.5! font-bold! text-hongbao-red-700! dark:text-night-red!">
              {SAMPLE_EXAMPLE.highlight}
            </mark>
            {SAMPLE_EXAMPLE.after}
          </Text>
          <SampleSpeaker />
        </div>

        <Text className="mt-0.5! text-sm! italic! leading-snug! text-gray-500!">
          {SAMPLE_EXAMPLE.pinyin}
        </Text>

        <div className="mt-2.5! flex! flex-col! gap-1.5! border-l-2! border-gray-100! pl-3!">
          {[
            { tag: "EN", lang: "en", text: SAMPLE_EXAMPLE.meaningEn },
            { tag: "MM", lang: "my", text: SAMPLE_EXAMPLE.meaningMm },
          ].map((m) => (
            <div key={m.tag} className="flex! items-start! gap-2!">
              <span className={`mt-0.5! ${SAMPLE_LANG_TAG}`}>{m.tag}</span>
              <Text
                lang={m.lang}
                className="text-sm! leading-snug! text-gray-800!"
              >
                {m.text}
              </Text>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

export default ExampleSample;
