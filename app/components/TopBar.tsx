import { IconButton, Flex, Button } from "@radix-ui/themes";
import { EnvelopeClosedIcon, GitHubLogoIcon } from "@radix-ui/react-icons";
import { ThemeChanger } from "./ThemeChanger";
import { MESSAGES, type Locale } from "@/lib/i18n";

const ICON_SIZE = 24;

interface TopBarProps {
  onInboxOpen: () => void;
  unreadCount: number;
  locale: Locale;
  onToggleLocale: () => void;
}

export function TopBar({
  onInboxOpen,
  unreadCount,
  locale,
  onToggleLocale,
}: TopBarProps) {
  const t = MESSAGES[locale];

  return (
    <Flex
      justify="end"
      align="center"
      px="5"
      py="3"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
      }}
    >
      <Flex gap="4" align="center">
        <Button
          size="1"
          variant="soft"
          color="gray"
          onClick={onToggleLocale}
          aria-label="Language"
        >
          {t.toggleLang}
        </Button>

        <div className="relative inline-flex">
          <IconButton
            size="4"
            variant="ghost"
            aria-label={t.inbox}
            onClick={onInboxOpen}
          >
            <EnvelopeClosedIcon width={ICON_SIZE} height={ICON_SIZE} />
          </IconButton>
          {unreadCount > 0 && (
            <span
              className="pointer-events-none absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-white"
              aria-label={`${unreadCount}`}
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </div>

        <IconButton
          size="4"
          variant="ghost"
          aria-label="GitHub"
          onClick={() =>
            window.open(
              "https://github.com/xiuse/ip-geoaddress-generator",
              "_blank"
            )
          }
        >
          <GitHubLogoIcon width={ICON_SIZE} height={ICON_SIZE} />
        </IconButton>

        <ThemeChanger iconSize={ICON_SIZE} />
      </Flex>
    </Flex>
  );
}
