import { AddressSetup } from "@eland-property/types/address-setup";

export interface AssetAddressResolver {
  addressSetup: AddressSetup;
  streetNo: string;
  streetName: string;
  cityName: string;
  provinceName: string;
  zipcode: string;
  unitNo?: string;
  overrideZipCode?: string;
}

export function resolveAssetAddress(asset: AssetAddressResolver): string {
  const { addressSetup, streetNo, streetName, cityName, provinceName, zipcode, unitNo, overrideZipCode } = asset;
  
  const baseStreet = `${streetNo} ${streetName}`.trim();
  const cityRegion = `${cityName}, ${provinceName}`;

  if (addressSetup === AddressSetup.UNIT_OVERRIDE) {
    return `${unitNo ? unitNo + ' - ' : ''}${baseStreet}, ${cityRegion} ${zipcode}`;
  }

  if (addressSetup === AddressSetup.FULL_OVERRIDE) {
    return `${unitNo ? unitNo + ' - ' : ''}${baseStreet}, ${cityRegion} ${overrideZipCode || zipcode}`;
  }

  // Fallback to default Property Only layout
  return `${baseStreet}, ${cityRegion} ${zipcode}`;
}