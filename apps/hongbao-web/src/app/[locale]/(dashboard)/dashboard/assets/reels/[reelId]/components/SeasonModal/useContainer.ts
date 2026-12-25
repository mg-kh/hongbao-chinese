import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import { apiErrorMessage } from "@/utils/apiErrorMessage";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { REEL_INVALIDATE_KEYS } from "@/app/[locale]/(dashboard)/dashboard/assets/reels/hooks/useReelDetail";
import { TReelSeason } from "@/app/[locale]/(dashboard)/dashboard/assets/reels/types/reel.type";

const schema = z.object({
  number: z.number().int().min(1, "Must be 1 or more").max(999),
  title: z.string().trim().max(200).optional(),
});
type FormField = z.infer<typeof schema>;

export interface SeasonModalProps {
  reelId: string;
  /** The season being edited; omitted when adding one. */
  season?: TReelSeason;
  nextNumber: number;
  onClose: () => void;
}

const useContainer = ({ reelId, season, nextNumber, onClose }: SeasonModalProps) => {
  const form = useForm<FormField>({
    mode: "onChange",
    resolver: zodResolver(schema),
    defaultValues: {
      number: season?.number ?? nextNumber,
      title: season?.title ?? "",
    },
  });

  const { mutate: save, isPending } = useMutationQuery({
    url: season ? `dashboard/reel-season/${season.id}` : "dashboard/reel-season",
    method: season ? "patch" : "post",
    invalidateKeys: REEL_INVALIDATE_KEYS,
  });

  const handleFormSubmit = form.handleSubmit((data) => {
    const body = { number: data.number, title: data.title || null };
    save(season ? body : { ...body, reelId }, {
      onSuccess: () => {
        showSuccessNoti();
        onClose();
      },
      // e.g. a season with this number already exists
      onError: (e: unknown) => showErrorNoti(apiErrorMessage(e)),
    });
  });

  return { form, isPending, handleFormSubmit };
};

export default useContainer;
