import { PrismaClient } from '@prisma/client';
import { SAMPLE_VIDEO_URL } from './video';

export type SeedHowItWorksVideo = {
  title: string;
  url: string;
  description?: string;
  showOnHomePage?: boolean;
};

export type SeedFestiveGreeting = {
  title: string;
  greeting: string;
  pinyin?: string;
  message?: string;
  /** Banner gradient, as #rrggbb. */
  colorFrom: string;
  colorTo: string;
  /** "YYYY-MM-DD", inclusive, Myanmar time. */
  startDate: string;
  endDate: string;
};

export const SEED_HOW_IT_WORKS_VIDEOS: SeedHowItWorksVideo[] = [
  {
    title: 'Getting Started with Hong Bao',
    url: SAMPLE_VIDEO_URL,
    description: 'Create your account, take the level test and pick a course.',
    showOnHomePage: true,
  },
  {
    title: 'Enrolling in a Course',
    url: SAMPLE_VIDEO_URL,
    description:
      'Choose a course, pay by bank transfer and upload your receipt.',
  },
  {
    title: 'Studying with Lessons and Flashcards',
    url: SAMPLE_VIDEO_URL,
    description:
      'Watch lessons, take quizzes and review words with flashcards.',
  },
];

export const SEED_FESTIVE_GREETINGS: SeedFestiveGreeting[] = [
  {
    title: 'Christmas & New Year 2027',
    greeting: '圣诞快乐，新年快乐',
    pinyin: 'Shèngdàn kuàilè, xīnnián kuàilè',
    message: 'Merry Christmas and Happy New Year!',
    colorFrom: '#14532d',
    colorTo: '#b91c1c',
    startDate: '2026-12-10',
    endDate: '2027-01-03',
  },
  {
    title: 'Chinese New Year 2027',
    greeting: '新年快乐',
    pinyin: 'Xīnnián kuàilè',
    message: 'Happy Year of the Goat! Wishing you health and good fortune.',
    colorFrom: '#8c1515',
    colorTo: '#d91e26',
    startDate: '2027-02-01',
    endDate: '2027-02-20',
  },
];

/** "YYYY-MM-DD" -> the UTC-midnight Date Prisma uses for a @db.Date column. */
const toDbDate = (isoDate: string) => new Date(`${isoDate}T00:00:00.000Z`);

/**
 * -----------------------
 * Seed "how it works" videos
 * -----------------------
 * Active tutorial videos in list order. Matches an existing video by title,
 * so it is safe to run again.
 */
export async function seedHowItWorksVideos(
  prisma: PrismaClient,
  videos: SeedHowItWorksVideo[] = SEED_HOW_IT_WORKS_VIDEOS,
) {
  for (const [sortOrder, seed] of videos.entries()) {
    const data = {
      ...seed,
      showOnHomePage: seed.showOnHomePage ?? false,
      isActive: true,
      sortOrder,
    };
    const existing = await prisma.howItWorksVideo.findFirst({
      where: { title: seed.title },
      select: { id: true },
    });
    if (existing) {
      await prisma.howItWorksVideo.update({ where: { id: existing.id }, data });
    } else {
      await prisma.howItWorksVideo.create({ data });
    }
  }
  console.log(`Seeded ${videos.length} how it works videos`);
}

/**
 * -----------------------
 * Seed festive greetings
 * -----------------------
 * Active home page banners for upcoming festivals. Matches an existing
 * greeting by title, so it is safe to run again.
 */
export async function seedFestiveGreetings(
  prisma: PrismaClient,
  greetings: SeedFestiveGreeting[] = SEED_FESTIVE_GREETINGS,
) {
  for (const seed of greetings) {
    const data = {
      ...seed,
      startDate: toDbDate(seed.startDate),
      endDate: toDbDate(seed.endDate),
      isActive: true,
    };
    const existing = await prisma.festiveGreeting.findFirst({
      where: { title: seed.title },
      select: { id: true },
    });
    if (existing) {
      await prisma.festiveGreeting.update({ where: { id: existing.id }, data });
    } else {
      await prisma.festiveGreeting.create({ data });
    }
  }
  console.log(`Seeded ${greetings.length} festive greetings`);
}

export type SeedFaq = {
  questionEn: string;
  answerEn: string;
  questionMm?: string;
  answerMm?: string;
};

/** Home page FAQ, in list order, English with its Myanmar translation. */
export const SEED_FAQS: SeedFaq[] = [
  {
    questionEn: 'What is Hong Bao?',
    answerEn:
      'Hong Bao is an online platform for learning Mandarin Chinese. It brings together HSK courses, video lessons, quizzes, timed mock tests, spaced-repetition flashcards and word games, so you can learn, practise and review in one place.',
    questionMm: 'Hong Bao ဆိုတာ ဘာလဲ။',
    answerMm:
      'Hong Bao သည် မန်ဒရင်း တရုတ်ဘာသာကို အွန်လိုင်းမှ လေ့လာနိုင်သော ပလက်ဖောင်း ဖြစ်ပါသည်။ HSK သင်တန်းများ၊ ဗီဒီယို သင်ခန်းစာများ၊ ဉာဏ်စမ်းများ၊ အချိန်သတ်မှတ် အစမ်းစာမေးပွဲများ၊ Spaced-repetition Flashcard များနှင့် စကားလုံးဂိမ်းများကို တစ်နေရာတည်းတွင် လေ့လာ၊ လေ့ကျင့်၊ ပြန်လှန်နိုင်ပါသည်။',
  },
  {
    questionEn: 'Is Hong Bao really free?',
    answerEn:
      'Yes. Basic courses, lessons, videos, quizzes and games are free. The rest, including HSK mock tests and flashcard decks, comes with a subscription: one plan opens everything until it ends.',
    questionMm: 'Hong Bao က တကယ် အခမဲ့လား။',
    answerMm:
      'ဟုတ်ကဲ့။ အခြေခံ သင်တန်းများ၊ သင်ခန်းစာများ၊ ဗီဒီယိုများ၊ ဉာဏ်စမ်းများနှင့် ဂိမ်းများကို အခမဲ့ အသုံးပြုနိုင်ပါသည်။ ကျန်သင်တန်းများ၊ HSK အစမ်းစာမေးပွဲများနှင့် Flashcard အစုံများကို Subscription ဖြင့် အသုံးပြုနိုင်ပါသည်။ Plan တစ်ခုတည်းဖြင့် သက်တမ်းကုန်သည်အထိ အားလုံးကို အသုံးပြုနိုင်ပါသည်။',
  },
  {
    questionEn: 'Which HSK levels do you cover?',
    answerEn:
      'Our curriculum follows HSK 1 to HSK 5, from your very first characters and pinyin up to upper-intermediate reading and conversation.',
    questionMm: 'HSK ဘယ်အဆင့်တွေ ပါဝင်သလဲ။',
    answerMm:
      'ကျွန်ုပ်တို့၏ သင်ရိုးသည် HSK 1 မှ HSK 5 အထိ ဖြစ်ပြီး ပထမဆုံး စာလုံးများနှင့် Pinyin မှစ၍ အလယ်အဆင့်အထက် စာဖတ်ခြင်းနှင့် စကားပြောအထိ လေ့လာနိုင်ပါသည်။',
  },
  {
    questionEn: "I've never studied Chinese. Can I start here?",
    answerEn:
      'Absolutely. Start with the free basic lessons: they teach pinyin, tones and stroke order from zero, then move you into HSK 1 at your own pace.',
    questionMm: 'တရုတ်စာ တစ်ခါမှ မလေ့လာဖူးပါ။ ဒီမှာ စလို့ရမလား။',
    answerMm:
      'ရပါသည်။ အခမဲ့ အခြေခံ သင်ခန်းစာများဖြင့် စတင်ပါ။ Pinyin၊ အသံနေအသံထားနှင့် စာလုံးရေးနည်းကို သုညမှ သင်ပေးပြီး သင့်အရှိန်နှင့် HSK 1 သို့ ဆက်လက် ခေါ်ဆောင်ပေးပါမည်။',
  },
  {
    questionEn: 'How do I pay for a course?',
    answerEn:
      'Add items to your cart and pay by KBZ Pay transfer from your own banking app. Then submit the last 6 digits of the transaction number and a payment screenshot. Our team checks it and unlocks your purchase. Have a promo code? Enter it at checkout.',
    questionMm: 'သင်တန်းအတွက် ဘယ်လို ငွေပေးချေရမလဲ။',
    answerMm:
      'ပစ္စည်းများကို ခြင်းတောင်းထဲ ထည့်ပြီး သင့်ဘဏ်အက်ပ်မှ KBZ Pay ဖြင့် ငွေလွှဲပါ။ ထို့နောက် ငွေလွှဲနံပါတ်၏ နောက်ဆုံး ဂဏန်း ၆ လုံးနှင့် ငွေလွှဲ Screenshot ကို တင်ပေးပါ။ ကျွန်ုပ်တို့အဖွဲ့က စစ်ဆေးပြီး ဝယ်ယူမှုကို ဖွင့်ပေးပါမည်။ Promo code ရှိပါက ငွေပေးချေချိန်တွင် ထည့်သွင်းနိုင်ပါသည်။',
  },
];

/**
 * -----------------------
 * Seed FAQs
 * -----------------------
 * Active home page questions in list order. Matches an existing FAQ by its
 * English question, so it is safe to run again.
 */
export async function seedFaqs(
  prisma: PrismaClient,
  faqs: SeedFaq[] = SEED_FAQS,
) {
  for (const [sortOrder, seed] of faqs.entries()) {
    const data = { ...seed, isActive: true, sortOrder };
    const existing = await prisma.faq.findFirst({
      where: { questionEn: seed.questionEn },
      select: { id: true },
    });
    if (existing) {
      await prisma.faq.update({ where: { id: existing.id }, data });
    } else {
      await prisma.faq.create({ data });
    }
  }
  console.log(`Seeded ${faqs.length} FAQs`);
}
