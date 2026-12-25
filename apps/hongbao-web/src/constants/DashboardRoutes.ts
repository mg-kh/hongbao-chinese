// Dashboard
export const DASHBOARD = "/dashboard";
export const REVENUE = "/dashboard/revenue";

// Tools
export const CREATE_HANZI_GRID = "/dashboard/create-hanzi-grid";

// Assets
export const CATEGORY_LIST = "/dashboard/assets/category";
export const COURSE_LIST = "/dashboard/assets/courses";
export const CARD_LIST = "/dashboard/assets/card";
export const FLASHCARD_LIST = "/dashboard/assets/flashcard";
export const LESSON_LIST = "/dashboard/assets/lessons";
export const SUB_LESSON_LIST = "/dashboard/assets/sub-lessons";
export const VIDEO_LIST = "/dashboard/assets/videos";
export const QUIZZES_LIST = "/dashboard/assets/quizzes";
export const ATTACH_QUIZ = "/dashboard/assets/attach-quizzes";
export const MOCK_TEST_LIST = "/dashboard/assets/mock-tests";
export const DAILY_LESSON_LIST = "/dashboard/assets/daily-lessons";
export const BLOG_LIST = "/dashboard/assets/blogs";
export const BLOG_CATEGORY_LIST = "/dashboard/assets/blog-category";
export const BLOG_SUB_CATEGORY_LIST = "/dashboard/assets/blog-sub-category";
export const BLOG_EDITOR = (blogId?: string) =>
  blogId
    ? `/dashboard/assets/blogs/editor/${blogId}`
    : "/dashboard/assets/blogs/editor";
export const REEL_LIST = "/dashboard/assets/reels";
export const REEL_CATEGORY_LIST = "/dashboard/assets/reel-category";
export const REEL_DETAIL = (reelId: string) =>
  `/dashboard/assets/reels/${reelId}`;

// Users
export const USERS = "/dashboard/users";
export const USER_DETAIL = (userId: string) => `/dashboard/users/${userId}`;
export const PURCHASES_APPROVED = "/dashboard/users/purchases/approved";
export const PURCHASES_PENDING = "/dashboard/users/purchases/pending-approved";
export const PURCHASES_REJECTED = "/dashboard/users/purchases/rejected";
export const PURCHASE_DETAIL = (purchaseId: string) =>
  `/dashboard/users/purchases/${purchaseId}`;
export const FEED_BACKS = "/dashboard/users/feedbacks";
export const ENROLLMENTS = "/dashboard/users/enrollments";

// Pricing
export const GENERATE_PROMO_CODES = "/dashboard/promotion/generate-promo-codes";
export const PROMOTIONS = "/dashboard/promotion/promotions";
export const PROMOTION_DETAIL = (promotionId: string) =>
  `/dashboard/promotion/promotions/${promotionId}`;
export const PRICING_COURSE = "/dashboard/pricing/course";
export const PRICING_FLASHCARD = "/dashboard/pricing/flash_card";
export const PRICING_MOCK_TEST = "/dashboard/pricing/mock_test";

// General (ADMIN only)
export const BANK_ACCOUNTS = "/dashboard/general/bank-accounts";
export const REVIEW_FORM_LINKS = "/dashboard/general/review-form-links";
export const HOW_IT_WORKS_VIDEOS = "/dashboard/general/how-it-works-videos";
export const FESTIVE_GREETINGS = "/dashboard/general/festive-greetings";
export const PRIVACY_POLICY_EDITOR = "/dashboard/general/privacy-policy";
export const FAQS = "/dashboard/general/faqs";
