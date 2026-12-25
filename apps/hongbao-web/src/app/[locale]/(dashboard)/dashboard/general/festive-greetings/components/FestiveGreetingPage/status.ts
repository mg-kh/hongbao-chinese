import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { TFestiveGreetingRes } from "@/app/[locale]/(dashboard)/dashboard/general/types/general.type";

dayjs.extend(utc);
dayjs.extend(timezone);

/** Same day boundary the API uses for the public banner. */
const todayInMyanmar = () => dayjs().tz("Asia/Yangon").format("YYYY-MM-DD");

export type TFestiveStatus = "live" | "scheduled" | "ended" | "inactive";

export const getFestiveStatus = (
  g: Pick<TFestiveGreetingRes, "isActive" | "startDate" | "endDate">,
): TFestiveStatus => {
  if (!g.isActive) return "inactive";
  const today = todayInMyanmar();
  if (today < g.startDate) return "scheduled";
  if (today > g.endDate) return "ended";
  return "live";
};

export const FESTIVE_STATUS_BADGE: Record<
  TFestiveStatus,
  { label: string; color: string }
> = {
  live: { label: "Showing now", color: "green" },
  scheduled: { label: "Scheduled", color: "blue" },
  ended: { label: "Ended", color: "gray" },
  inactive: { label: "Inactive", color: "gray" },
};

export const formatFestiveDate = (d: string) => dayjs(d).format("DD MMM YYYY");
