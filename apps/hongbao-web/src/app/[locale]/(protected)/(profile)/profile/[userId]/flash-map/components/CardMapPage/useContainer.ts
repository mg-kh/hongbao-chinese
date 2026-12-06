"use client";

import { buildRelations } from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/relations";
import useMyFlashcards from "@/hooks/global-data-fetching/useMyFlashcards";
import { useRouter } from "@/i18n/navigation";
import { useParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";

/**
 * One card of the Flash Map: the card itself and how it connects to every
 * other card the user is enrolled in.
 */
const useContainer = () => {
  const { userId, cardId } = useParams();
  const router = useRouter();
  const { cards, isLoading } = useMyFlashcards();

  const card = useMemo(
    () => cards.find((c) => c.id === cardId) ?? null,
    [cards, cardId],
  );
  const branches = useMemo(
    () => (card ? buildRelations(card, cards) : []),
    [card, cards],
  );
  const relatedCount = branches.reduce((n, b) => n + b.cards.length, 0);

  const flashMapHref = `/profile/${userId}/flash-map`;
  // card whose meaning is open in the dialog - kept by id and read from the
  // cache, so a rating made in the dialog shows up straight away
  const [previewId, setPreviewId] = useState<string | null>(null);
  const previewCard = useMemo(
    () => cards.find((c) => c.id === previewId) ?? null,
    [cards, previewId],
  );
  // stable callbacks taking ids: the map and its nodes are memoised on them
  const closePreview = useCallback(() => setPreviewId(null), []);
  const openCard = useCallback(
    (id: string) => {
      setPreviewId(null);
      router.push(`${flashMapHref}/${id}`);
    },
    [router, flashMapHref],
  );

  return {
    userId: String(userId),
    isLoading,
    card,
    branches,
    relatedCount,
    flashMapHref,
    openCard,
    previewCard,
    openPreview: setPreviewId,
    closePreview,
  };
};

export default useContainer;
