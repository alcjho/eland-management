import { AssetType } from "@eland-property/types/asset-type.type";

export type Preferences = {
    userId?: string;
    ownerId?: string;
    landingTab: string;
    activeLandingTabs?: AssetType[];
    defaultCountry: string;
    targetCountries?: string[];
    currency: string;
    allowedCurrencies?: string[];
}