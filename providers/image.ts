import { joinURL } from "ufo";
import type { ProviderGetImage } from "@nuxt/image";
import { createOperationsGenerator } from "#image";

const operationsGenerator = createOperationsGenerator();

export const getImage: ProviderGetImage = (
  src,
  { modifiers = {}, baseURL } = {}
) => {
  const { public: config } = useRuntimeConfig();
  if (!baseURL) {
    // also support runtime config
    // Falls back to the self-hosted copy so images still load when NUXT_PUBLIC_ASSET_URL is not set (e.g. local dev without .env).
    baseURL = config.assetUrl || "/ias";
  }

  const operations = operationsGenerator(modifiers);

  return {
    url: joinURL(baseURL, src + (operations ? "?" + operations : "")),
  };
};
