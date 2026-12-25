import {
  ATTACH_QUIZ,
  BANK_ACCOUNTS,
  BLOG_CATEGORY_LIST,
  BLOG_LIST,
  BLOG_SUB_CATEGORY_LIST,
  CARD_LIST,
  CATEGORY_LIST,
  COURSE_LIST,
  CREATE_HANZI_GRID,
  DAILY_LESSON_LIST,
  DASHBOARD,
  ENROLLMENTS,
  FAQS,
  FEED_BACKS,
  FESTIVE_GREETINGS,
  FLASHCARD_LIST,
  GENERATE_PROMO_CODES,
  PROMOTIONS,
  HOW_IT_WORKS_VIDEOS,
  LESSON_LIST,
  MOCK_TEST_LIST,
  PRIVACY_POLICY_EDITOR,
  PURCHASES_APPROVED,
  QUIZZES_LIST,
  REEL_CATEGORY_LIST,
  REEL_LIST,
  REVENUE,
  REVIEW_FORM_LINKS,
  SUB_LESSON_LIST,
  USERS,
  VIDEO_LIST,
} from "@/constants/DashboardRoutes";
import {
  IconBooks,
  IconLayoutDashboard,
  IconMoneybagPlus,
  IconSettings,
  IconTools,
  IconUsers,
} from "@tabler/icons-react";
import type { useTranslations } from "next-intl";
import type { NavSection } from "@/components/Navbar/Dashboard/SideBarMenu/types/sideBarMenu.type";

export const getSidebarSections = (
  t: ReturnType<typeof useTranslations>,
): NavSection[] => [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: IconLayoutDashboard,
    links: [
      { label: "Overview", href: DASHBOARD, exact: true },
      { label: "Revenue", href: REVENUE, segment: "revenue" },
    ],
  },
  {
    id: "users",
    label: "Users",
    icon: IconUsers,
    segment: "users",
    links: [
      { label: "All Users", href: USERS },
      { label: "Enrollments", href: ENROLLMENTS, segment: "enrollments" },
      { label: "Purchases", href: PURCHASES_APPROVED, segment: "purchases" },
      { label: "Feedbacks", href: FEED_BACKS, segment: "feedbacks" },
    ],
  },
  {
    id: "assets",
    label: "Assets",
    icon: IconBooks,
    segment: "assets",
    links: [
      {
        group: "General",
        links: [{ label: "Category", href: CATEGORY_LIST }],
      },
      {
        group: "Courses",
        links: [
          { label: t("DashboardSidebar.courses"), href: COURSE_LIST },
          { label: t("DashboardSidebar.lessons"), href: LESSON_LIST },
          { label: "Sub Lessons", href: SUB_LESSON_LIST },
          { label: "Videos", href: VIDEO_LIST },
          { label: "Quizzes", href: QUIZZES_LIST, segment: "quizzes" },
          {
            label: "Attach Quizzes",
            href: ATTACH_QUIZ,
            segment: "attach-quizzes",
          },
        ],
      },
      {
        group: "Flashcards",
        links: [
          { label: "Flashcard", href: FLASHCARD_LIST },
          { label: "Cards", href: CARD_LIST },
        ],
      },
      {
        group: "Mock Tests",
        links: [
          {
            label: "Mock Tests",
            href: MOCK_TEST_LIST,
            segment: "mock-tests",
          },
          {
            label: "Daily Lessons",
            href: DAILY_LESSON_LIST,
            segment: "daily-lessons",
          },
        ],
      },
      {
        group: "Blogs",
        links: [
          { label: "Blog Categories", href: BLOG_CATEGORY_LIST },
          {
            label: "Blog Sub-categories",
            href: BLOG_SUB_CATEGORY_LIST,
          },
          { label: "Blogs", href: BLOG_LIST, segment: "blogs" },
        ],
      },
      {
        group: "Reels",
        links: [
          { label: "Reel Categories", href: REEL_CATEGORY_LIST },
          { label: "Reels", href: REEL_LIST, segment: "reels" },
        ],
      },
    ],
  },
  {
    id: "promotion",
    label: "Promotion",
    icon: IconMoneybagPlus,
    segment: "promotion",
    links: [
      { label: "Promotions", href: PROMOTIONS },
      { label: "Generate Promo Codes", href: GENERATE_PROMO_CODES },
      // { label: "Pricing - Course", href: PRICING_COURSE },
      // { label: "Pricing - Flash Cards", href: PRICING_FLASHCARD },
      // { label: "Mock Tests", href: PRICING_MOCK_TEST },
    ],
  },
  {
    id: "general",
    label: "General",
    icon: IconSettings,
    segment: "general",
    links: [
      { label: "Bank Accounts", href: BANK_ACCOUNTS },
      { label: "Review Form Links", href: REVIEW_FORM_LINKS },
      { label: "How It Works Videos", href: HOW_IT_WORKS_VIDEOS },
      { label: "Festive Greetings", href: FESTIVE_GREETINGS },
      { label: "Privacy Policy", href: PRIVACY_POLICY_EDITOR },
      { label: "FAQs", href: FAQS },
    ],
  },
  {
    id: "tools",
    label: "Tools",
    icon: IconTools,
    segment: "create-hanzi-grid",
    links: [{ label: "Create Hanzi Grid", href: CREATE_HANZI_GRID }],
  },
];
