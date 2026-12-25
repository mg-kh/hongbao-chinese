import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import { apiErrorMessage } from "@/utils/apiErrorMessage";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { REEL_INVALIDATE_KEYS } from "@/app/[locale]/(dashboard)/dashboard/assets/reels/hooks/useReelDetail";
import {
  TReelEpisode,
  TReelSeason,
} from "@/app/[locale]/(dashboard)/dashboard/assets/reels/types/reel.type";

const schema = z.object({
  seasonId: z.string().min(1, "Season is required"),
  number: z.number().int().min(1, "Must be 1 or more").max(9999),
  title: z.string().trim().min(1, "Title is required").max(200),
  description: z.string().trim().max(2000).optional(),
  videoUrl: z.url("Upload a video or paste a YouTube or video link"),
  thumbnailUrl: z.string().nullable(),
  // NumberInput yields "" when cleared.
  duration: z.union([z.number().int().min(0), z.literal("")]),
  published: z.boolean(),
});
type FormField = z.infer<typeof schema>;

export interface EpisodeModalProps {
  seasons: TReelSeason[];
  seasonId: string;
  /** The episode being edited; omitted when adding one. */
  episode?: TReelEpisode;
  nextNumber: number;
  onClose: () => void;
}

const useContainer = ({
  seasons,
  seasonId,
  episode,
  nextNumber,
  onClose,
}: EpisodeModalProps) => {
  const form = useForm<FormField>({
    mode: "onChange",
    resolver: zodResolver(schema),
    defaultValues: {
      seasonId,
      number: episode?.number ?? nextNumber,
      title: episode?.title ?? "",
      description: episode?.description ?? "",
      videoUrl: episode?.videoUrl ?? "",
      thumbnailUrl: episode?.thumbnailUrl ?? null,
      duration: episode?.duration ?? "",
      published: episode?.published ?? true,
    },
  });

  const { mutate: save, isPending } = useMutationQuery({
    url: episode
      ? `dashboard/reel-episode/${episode.id}`
      : "dashboard/reel-episode",
    method: episode ? "patch" : "post",
    invalidateKeys: REEL_INVALIDATE_KEYS,
  });
  const { mutate: deleteItem, isPending: isDeletePending } = useMutationQuery({
    url: `dashboard/reel-episode/${episode?.id}`,
    method: "delete",
    invalidateKeys: REEL_INVALIDATE_KEYS,
  });

  const onError = (e: unknown) => showErrorNoti(apiErrorMessage(e));
  const onSuccess = () => {
    showSuccessNoti();
    onClose();
  };

  const handleFormSubmit = form.handleSubmit((data) => {
    save(
      {
        ...data,
        description: data.description || null,
        duration: data.duration === "" ? null : data.duration,
      },
      { onSuccess, onError },
    );
  });

  const handleDelete = () => deleteItem({}, { onSuccess, onError });

  // Filled from the uploaded file or the player, unless typed in by hand.
  const handleDuration = (seconds: number) => {
    if (form.getValues("duration") === "") {
      form.setValue("duration", seconds, { shouldDirty: true });
    }
  };

  const seasonOptions = seasons.map((s) => ({
    value: s.id,
    label: s.title ? `Season ${s.number} · ${s.title}` : `Season ${s.number}`,
  }));

  return {
    form,
    isEdit: !!episode,
    isPending,
    isDeletePending,
    handleFormSubmit,
    handleDelete,
    handleDuration,
    seasonOptions,
  };
};

export default useContainer;
