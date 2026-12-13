import { PrismaClient } from '@prisma/client';
import { estimateReadMinutes } from '../../src/utils/readMinutes';

export type SeedBlogCategory = {
  name: string;
  description?: string;
  subCategories: { name: string; description?: string }[];
};

export type SeedBlog = {
  title: string;
  slug: string;
  excerpt: string;
  /** Editor HTML, as the dashboard's rich text editor would save it. */
  content: string;
  /** Name of the blog category (see SEED_BLOG_CATEGORIES). */
  category: string;
  /** Name of a sub-category inside `category`. */
  subCategory?: string;
  published: boolean;
};

export const SEED_BLOG_CATEGORIES: SeedBlogCategory[] = [
  {
    name: 'Learning Tips',
    description: 'Study methods and habits for learning Chinese.',
    subCategories: [
      { name: 'Study Methods', description: 'How to study effectively.' },
      { name: 'Motivation', description: 'Staying consistent over time.' },
    ],
  },
  {
    name: 'Grammar',
    description: 'Explanations of common Chinese grammar points.',
    subCategories: [
      { name: 'Particles', description: '了, 的, 吗 and friends.' },
      { name: 'Sentence Patterns', description: 'Common structures.' },
    ],
  },
  {
    name: 'HSK Exam',
    description: 'Preparing for the HSK exams.',
    subCategories: [
      { name: 'Exam Strategy', description: 'Tips for exam day.' },
      { name: 'Vocabulary', description: 'Word lists by level.' },
    ],
  },
  {
    name: 'Culture',
    description: 'Chinese festivals, customs and daily life.',
    subCategories: [
      { name: 'Festivals', description: 'Traditional holidays.' },
      { name: 'Daily Life', description: 'Customs and etiquette.' },
    ],
  },
];

export const SEED_BLOGS: SeedBlog[] = [
  {
    title: 'How to Remember Chinese Characters',
    slug: 'how-to-remember-chinese-characters',
    excerpt: 'Break characters into radicals and review them with spaced repetition.',
    category: 'Learning Tips',
    subCategory: 'Study Methods',
    published: true,
    content: `<h2>Start with radicals</h2>
<p>Most characters are built from smaller parts called radicals. For example, 妈 (mā, mother) combines 女 (woman) with 马 (mǎ), which gives the sound.</p>
<h2>Use spaced repetition</h2>
<p>Review new characters after one day, three days and a week. Flashcards make this easy.</p>
<ul><li>Learn 5–10 new characters a day.</li><li>Write each one a few times.</li><li>Use them in a short sentence.</li></ul>`,
  },
  {
    title: 'Building a Daily Chinese Habit',
    slug: 'building-a-daily-chinese-habit',
    excerpt: 'Fifteen minutes every day beats two hours once a week.',
    category: 'Learning Tips',
    subCategory: 'Motivation',
    published: true,
    content: `<p>Consistency matters more than intensity. Pick a fixed time each day and keep the session short.</p>
<h2>Ideas for a 15-minute session</h2>
<ol><li>Review yesterday's flashcards.</li><li>Learn one new grammar point.</li><li>Listen to a short dialogue.</li></ol>
<p>加油！(jiāyóu — keep going!)</p>`,
  },
  {
    title: 'When to Use 了 (le)',
    slug: 'when-to-use-le',
    excerpt: 'The particle 了 marks a completed action or a change of state.',
    category: 'Grammar',
    subCategory: 'Particles',
    published: true,
    content: `<h2>Completed action</h2>
<p>我吃了饭。(Wǒ chī le fàn.) — I ate.</p>
<h2>Change of state</h2>
<p>下雨了。(Xià yǔ le.) — It has started to rain.</p>
<p>Don't use 了 with habitual actions: 我每天喝咖啡 (I drink coffee every day) has no 了.</p>`,
  },
  {
    title: 'The 是…的 Construction',
    slug: 'the-shi-de-construction',
    excerpt: 'Use 是…的 to stress when, where or how something happened.',
    category: 'Grammar',
    subCategory: 'Sentence Patterns',
    published: true,
    content: `<p>是…的 highlights details of a past event.</p>
<ul><li>我是昨天来的。— I came <strong>yesterday</strong>.</li><li>他是坐飞机来的。— He came <strong>by plane</strong>.</li></ul>
<p>The action itself is already known; the sentence focuses on the detail between 是 and 的.</p>`,
  },
  {
    title: '5 Tips for the HSK 1 Exam',
    slug: 'five-tips-for-the-hsk-1-exam',
    excerpt: 'What to expect on HSK 1 and how to prepare in the last week.',
    category: 'HSK Exam',
    subCategory: 'Exam Strategy',
    published: true,
    content: `<p>HSK 1 has a listening and a reading section, about 40 minutes in total.</p>
<ol><li>Know all 150 words.</li><li>Practise with mock tests under time.</li><li>Read pinyin and characters together.</li><li>Answer every question — there is no penalty for guessing.</li><li>Sleep well the night before.</li></ol>`,
  },
  {
    title: 'Essential HSK 2 Words',
    slug: 'essential-hsk-2-words',
    excerpt: 'A short list of high-frequency HSK 2 words to learn first.',
    category: 'HSK Exam',
    subCategory: 'Vocabulary',
    published: false,
    content: `<p>Start with these common words:</p>
<ul><li>已经 (yǐjīng) — already</li><li>因为 (yīnwèi) — because</li><li>所以 (suǒyǐ) — so</li><li>准备 (zhǔnbèi) — to prepare</li><li>知道 (zhīdào) — to know</li></ul>`,
  },
  {
    title: 'Why Red Envelopes (红包) Matter',
    slug: 'why-red-envelopes-matter',
    excerpt: 'The story behind 红包 and how they are given at Chinese New Year.',
    category: 'Culture',
    subCategory: 'Festivals',
    published: true,
    content: `<p>红包 (hóngbāo) are red envelopes filled with money, given during Spring Festival and at weddings.</p>
<h2>Etiquette</h2>
<ul><li>Give and receive with both hands.</li><li>Avoid amounts with the number 4 (四 sounds like 死, death).</li><li>Say 新年快乐 (Xīnnián kuàilè) — Happy New Year!</li></ul>`,
  },
  {
    title: 'Table Manners in China',
    slug: 'table-manners-in-china',
    excerpt: 'A few dining customs that are good to know before your first meal.',
    category: 'Culture',
    subCategory: 'Daily Life',
    published: true,
    content: `<p>Meals are shared: dishes go in the middle and everyone takes from them.</p>
<ul><li>Don't stick chopsticks upright in rice.</li><li>Let the host or eldest start eating first.</li><li>Offering to pay is polite; expect friendly arguing over the bill.</li></ul>`,
  },
];

/**
 * -----------------------
 * Seed blog categories
 * -----------------------
 * Upserts categories by their unique `name` and sub-categories by
 * (categoryId, name), so it is safe to run again. Returns ids keyed by
 * category name, with sub-category ids keyed by sub-category name.
 */
export async function seedBlogCategories(
  prisma: PrismaClient,
  categories: SeedBlogCategory[] = SEED_BLOG_CATEGORIES,
): Promise<Record<string, { id: string; subCategoryIds: Record<string, string> }>> {
  const ids: Record<string, { id: string; subCategoryIds: Record<string, string> }> = {};
  let subCount = 0;
  for (const { name, description, subCategories } of categories) {
    const category = await prisma.blogCategory.upsert({
      where: { name },
      update: { description },
      create: { name, description },
      select: { id: true },
    });
    const subCategoryIds: Record<string, string> = {};
    for (const sub of subCategories) {
      const subCategory = await prisma.blogSubCategory.upsert({
        where: { categoryId_name: { categoryId: category.id, name: sub.name } },
        update: { description: sub.description },
        create: { ...sub, categoryId: category.id },
        select: { id: true },
      });
      subCategoryIds[sub.name] = subCategory.id;
      subCount++;
    }
    ids[name] = { id: category.id, subCategoryIds };
  }
  console.log(
    `Seeded ${categories.length} blog categories and ${subCount} blog sub-categories`,
  );
  return ids;
}

/**
 * -----------------------
 * Seed blogs
 * -----------------------
 * Upserts posts by their unique `slug`, so it is safe to run again.
 * readMinutes is computed like BlogService does; coverImage stays null
 * (the content has no images), so cards fall back to the category gradient.
 */
export async function seedBlogs(
  prisma: PrismaClient,
  authorId: string,
  categoryIds: Awaited<ReturnType<typeof seedBlogCategories>>,
  blogs: SeedBlog[] = SEED_BLOGS,
) {
  for (const { category, subCategory, ...blog } of blogs) {
    const cat = categoryIds[category];
    if (!cat) throw new Error(`Unknown blog category: ${category}`);
    const subCategoryId = subCategory ? cat.subCategoryIds[subCategory] : null;
    if (subCategory && !subCategoryId) {
      throw new Error(`Unknown sub-category "${subCategory}" in "${category}"`);
    }

    const data = {
      ...blog,
      categoryId: cat.id,
      subCategoryId,
      authorId,
      readMinutes: estimateReadMinutes(blog.content),
    };
    await prisma.blog.upsert({
      where: { slug: blog.slug },
      // Keep an existing publishedAt, as BlogService does.
      update: data,
      create: { ...data, publishedAt: blog.published ? new Date() : null },
    });
  }
  console.log(`Seeded ${blogs.length} blogs`);
}
