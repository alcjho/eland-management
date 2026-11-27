export enum LodgeAssetType {
  PARKING = 'parking',
  PARKINGS = 'parkings',
  BEDROOM = 'bedroom',
  BEDROOMS = 'bedrooms',
  AMENITY = 'amenity',
  AMENITIES = 'amenities',
  POSSESSION = 'possession',
  POSSESSIONS = 'possessions',
}

export type NormalizedLodgeAssetType =
  'parking' | 'bedroom' | 'amenity' | 'possession';

export function normalizeLodgeAssetType(
  assetType: LodgeAssetType | string,
): NormalizedLodgeAssetType {
  switch (assetType) {
    case LodgeAssetType.PARKING:
    case LodgeAssetType.PARKINGS:
      return 'parking';
    case LodgeAssetType.BEDROOM:
    case LodgeAssetType.BEDROOMS:
      return 'bedroom';
    case LodgeAssetType.AMENITY:
    case LodgeAssetType.AMENITIES:
      return 'amenity';
    case LodgeAssetType.POSSESSION:
    case LodgeAssetType.POSSESSIONS:
      return 'possession';
    default:
      throw new Error(`Unsupported lodge asset type: ${assetType}`);
  }
}
