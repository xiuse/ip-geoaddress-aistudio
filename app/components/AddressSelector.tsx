import { useState, useEffect, useMemo } from "react";
import { Box, Flex, Select, Button } from "@radix-ui/themes";
import * as Popover from "@radix-ui/react-popover";
import { COUNTRIES, getCountryByName } from "@/lib/countries";
import { MESSAGES, type Locale } from "@/lib/i18n";
import styles from "./AddressSelector.module.css";

type RegionData = {
  [country: string]: {
    [state: string]: string[];
  };
};

interface AddressSelectorProps {
  children: React.ReactNode;
  onSelect: (address: string) => void;
  locale?: Locale;
}

function buildInitialRegions(): RegionData {
  const map: RegionData = { "United States": {} };
  for (const country of COUNTRIES) {
    if (country.name !== "United States") {
      map[country.name] = country.regions;
    }
  }
  return map;
}

export function AddressSelector({
  children,
  onSelect,
  locale = "zh",
}: Readonly<AddressSelectorProps>) {
  const t = MESSAGES[locale];
  const [country, setCountry] = useState<string>("United States");
  const [state, setState] = useState<string>("");
  const [city, setCity] = useState<string>("");
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(false);
  const [regionData, setRegionData] = useState<RegionData>(buildInitialRegions);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadRegionData = async () => {
      try {
        setIsLoading(true);
        const response = await fetch("/data/regionData.json");
        const data = (await response.json()) as RegionData;
        setRegionData((prev) => ({ ...prev, ...data }));
      } catch (error) {
        console.error("加载地理数据失败:", error);
      } finally {
        setIsLoading(false);
      }
    };
    void loadRegionData();
  }, []);

  useEffect(() => {
    setState("");
    setCity("");
  }, [country]);

  useEffect(() => {
    setCity("");
  }, [state]);

  const currentCountry = useMemo(() => getCountryByName(country), [country]);
  const isWaitingForUSData = country === "United States" && isLoading;

  const handleConfirm = () => {
    if (country && state && city) {
      onSelect(`${country}|${state}|${city}`);
      setOpen(false);
    }
  };

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (!hover) {
      timer = setTimeout(() => {
        setOpen(false);
      }, 200);
    } else {
      setOpen(true);
    }
    return () => {
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [hover]);

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <Box
          style={{ flex: 1 }}
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
        >
          {children}
        </Box>
      </Popover.Trigger>
      <Popover.Content
        align="center"
        sideOffset={4}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        className={styles.popoverContent}
      >
        <Box p="3">
          <Flex direction="column" gap="3">
            <Select.Root value={country} onValueChange={setCountry}>
              <Select.Trigger />
              <Select.Content>
                {COUNTRIES.map((item) => (
                  <Select.Item key={item.code} value={item.name}>
                    {item.flag} {locale === "zh" ? item.label : item.name}
                  </Select.Item>
                ))}
              </Select.Content>
            </Select.Root>

            <Select.Root value={state} onValueChange={setState}>
              <Select.Trigger
                placeholder={
                  isWaitingForUSData
                    ? t.loading
                    : locale === "zh"
                    ? currentCountry?.stateLabel || t.selectStateFallback
                    : t.selectStateFallback
                }
              />
              <Select.Content>
                {country &&
                  regionData[country] &&
                  Object.keys(regionData[country] || {})
                    .sort((a, b) => a.localeCompare(b))
                    .map((stateName) => (
                      <Select.Item key={stateName} value={stateName}>
                        {stateName}
                      </Select.Item>
                    ))}
              </Select.Content>
            </Select.Root>

            <Select.Root value={city} onValueChange={setCity}>
              <Select.Trigger
                placeholder={isWaitingForUSData ? t.loading : t.selectCity}
              />
              <Select.Content>
                {country &&
                  state &&
                  [...(regionData[country]?.[state] || [])]
                    .sort((a, b) => a.localeCompare(b))
                    .map((cityName, index) => (
                      <Select.Item
                        key={`${state}-${cityName}-${index}`}
                        value={cityName}
                      >
                        {cityName}
                      </Select.Item>
                    ))}
              </Select.Content>
            </Select.Root>

            <Button
              onClick={handleConfirm}
              disabled={!country || !state || !city || isWaitingForUSData}
            >
              {isWaitingForUSData ? t.loading : t.confirm}
            </Button>
          </Flex>
        </Box>
      </Popover.Content>
    </Popover.Root>
  );
}
