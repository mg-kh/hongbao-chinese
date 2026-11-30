import {
  IconBrandFacebook,
  IconBrandMessenger,
  IconBrandTelegram,
  IconBrandViber,
  IconBrandX,
} from "@tabler/icons-react";
import { useMounted } from "@mantine/hooks";
import { useCallback, useMemo } from "react";

interface Params {
  title: string;
  text?: string;
  url?: string;
}

const toAbsoluteUrl = (url?: string) => {
  if (!url) return window.location.href;
  return new URL(url, window.location.origin).toString();
};

const useContainer = ({ title, text, url }: Params) => {
  // window/navigator aren't available during SSR, so resolve after mount.
  const mounted = useMounted();
  const shareUrl = mounted ? toAbsoluteUrl(url) : (url ?? "");
  const canNativeShare = mounted && typeof navigator.share === "function";

  const handleNativeShare = useCallback(async () => {
    try {
      await navigator.share({ title, text, url: shareUrl });
    } catch {
      // User dismissed the sheet or sharing failed — nothing to do.
    }
  }, [shareUrl, text, title]);

  const targets = useMemo(() => {
    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedTitle = encodeURIComponent(title);
    return [
      {
        key: "facebook",
        label: "Facebook",
        icon: IconBrandFacebook,
        href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      },
      {
        key: "messenger",
        label: "Messenger",
        icon: IconBrandMessenger,
        href: `fb-messenger://share/?link=${encodedUrl}`,
      },
      {
        key: "telegram",
        label: "Telegram",
        icon: IconBrandTelegram,
        href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`,
      },
      {
        key: "viber",
        label: "Viber",
        icon: IconBrandViber,
        href: `viber://forward?text=${encodeURIComponent(`${title} ${shareUrl}`)}`,
      },
      {
        key: "x",
        label: "X",
        icon: IconBrandX,
        href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
      },
    ];
  }, [shareUrl, title]);

  return { shareUrl, canNativeShare, handleNativeShare, targets };
};

export default useContainer;
