import { Heading, Flex, Text, Code, Skeleton } from "@radix-ui/themes";
import { MESSAGES, type Locale } from "@/lib/i18n";

interface HeaderProps {
  ipLoading: boolean;
  ipError: Error | null;
  detectedIp: string;
  locale: Locale;
}

export const Header = ({
  ipLoading,
  ipError,
  detectedIp,
  locale,
}: HeaderProps) => {
  const t = MESSAGES[locale];

  return (
    <Flex direction="column" align="center" gap="2">
      <Heading size="8" align="center">
        {t.appTitle} 🌍
      </Heading>
      <Flex gap="2" align="center" wrap="wrap" justify="center">
        <Text size="4" color="gray">
          {t.currentIp}
        </Text>
        {ipLoading ? (
          <Skeleton>
            <Code size="4">loading...</Code>
          </Skeleton>
        ) : ipError ? (
          <Text color="red">{t.ipFetchFailed}</Text>
        ) : (
          <Code size="4">{detectedIp}</Code>
        )}
      </Flex>
    </Flex>
  );
};
