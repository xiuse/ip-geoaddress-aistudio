"use client";

import { useState } from "react";
import { DataList, IconButton, Box, Flex, Button } from "@radix-ui/themes";
import { GlobeIcon, ChevronDownIcon, ChevronUpIcon } from "@radix-ui/react-icons";
import { Signal } from "@preact/signals-react";
import { Address } from "../types";
import { addressService } from "@/services/addressService";
import { InfoItem } from "./InfoItem";
import { MESSAGES, type Locale } from "@/lib/i18n";

interface AddressInfoProps {
  addressSignal: Signal<Address | null>;
  loading: boolean;
  locale: Locale;
}

interface AddressField {
  id: keyof Address;
  label: string;
}

export function AddressInfo({
  addressSignal,
  loading,
  locale,
}: Readonly<AddressInfoProps>) {
  const t = MESSAGES[locale];
  const [showMap, setShowMap] = useState(true);

  const address = addressSignal.value;
  const mapUrl = address ? addressService.getGoogleMapUrl(address) : null;
  const mapQuery = address
    ? [address.road, address.city, address.state, address.country]
        .filter(Boolean)
        .join(", ")
    : "";

  const addressFields: AddressField[] = [
    { id: "road", label: t.road },
    { id: "city", label: t.city },
    { id: "state", label: t.state },
    { id: "postcode", label: t.postcode },
    { id: "country", label: t.country },
  ];

  const mapIcon =
    mapUrl && address ? (
      <IconButton
        size="1"
        variant="ghost"
        className="cursor-pointer"
        aria-label={t.openGoogleMaps}
        onClick={() => window.open(mapUrl, "_blank")}
      >
        <GlobeIcon />
      </IconButton>
    ) : undefined;

  return (
    <Flex direction="column" gap="3">
      <DataList.Root>
        {addressFields.map((field) => (
          <InfoItem
            key={field.id}
            label={field.label}
            value={address?.[field.id]?.toString()}
            loading={loading}
            extraIcon={field.id === "road" ? mapIcon : undefined}
          />
        ))}
      </DataList.Root>

      {!loading && address && mapQuery && (
        <Box>
          <Flex justify="between" align="center" mb="2">
            <Button
              size="1"
              variant="ghost"
              color="gray"
              onClick={() => setShowMap((prev) => !prev)}
            >
              {showMap ? <ChevronUpIcon /> : <ChevronDownIcon />}
              {showMap ? t.hideMap : t.showMap}
            </Button>
            {mapUrl && (
              <Button
                size="1"
                variant="ghost"
                onClick={() => window.open(mapUrl, "_blank")}
              >
                <GlobeIcon />
                {t.openGoogleMaps}
              </Button>
            )}
          </Flex>
          {showMap && (
            <Box
              className="w-full overflow-hidden rounded-md border border-gray-200 dark:border-gray-700"
              style={{ height: "190px" }}
            >
              <iframe
                title={t.mapPreview}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(
                  mapQuery
                )}&output=embed&z=15`}
              />
            </Box>
          )}
        </Box>
      )}
    </Flex>
  );
}
