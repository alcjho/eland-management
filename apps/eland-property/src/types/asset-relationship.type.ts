import { Amenity } from '@eland-property/entities/amenity.entity';
import { Bedroom } from '@eland-property/entities/bedroom.entity';
import { Lodge } from '@eland-property/entities/lodge.entity';
import { Parking } from '@eland-property/entities/parking.entity';
import { Possession } from '@eland-property/entities/possession.entity';
import { Property } from '@eland-property/entities/property.entity';
import { Room } from '@eland-property/entities/room.entity';
import { StorageUnit } from '@eland-property/entities/storage.entity';

export type AssetKey =
  | 'property'
  | 'lodge'
  | 'bedroom'
  | 'room'
  | 'storage'
  | 'amenity'
  | 'parking'
  | 'possession';

export type ParentAssetKey = 'lodge' | 'bedroom' | 'room' | 'storage' | 'amenity';

export interface ChildAssetDefinition {
  childType: AssetKey;
  entity: new (...args: any[]) => any;
  relation: string;
  parentIdColumn: string;
  otherParentColumns: string[];
  legacyParentColumns?: string[];
  embeddedMainAsset?: boolean;
  label: string;
}

export interface ParentAssetDefinition {
  entity: new (...args: any[]) => any;
  label: string;
  children: ChildAssetDefinition[];
}

const ASSET_ALIASES: Record<string, AssetKey> = {
  property: 'property', properties: 'property',
  lodge: 'lodge', lodges: 'lodge',
  bedroom: 'bedroom', bedrooms: 'bedroom',
  room: 'room', rooms: 'room',
  storage: 'storage', storages: 'storage', storageunit: 'storage', storageunits: 'storage',
  amenity: 'amenity', amenities: 'amenity',
  parking: 'parking', parkings: 'parking',
  possession: 'possession', possessions: 'possession',
};

export const ASSET_ENTITIES: Record<AssetKey, new (...args: any[]) => any> = {
  property: Property,
  lodge: Lodge,
  bedroom: Bedroom,
  room: Room,
  storage: StorageUnit,
  amenity: Amenity,
  parking: Parking,
  possession: Possession,
};

export const ASSET_RELATIONSHIPS: Record<ParentAssetKey, ParentAssetDefinition> = {
  lodge: {
    entity: Lodge,
    label: 'lodge',
    children: [
      {
        childType: 'bedroom',
        entity: Bedroom,
        relation: 'lodge',
        parentIdColumn: 'lodgeId',
        otherParentColumns: [],
        embeddedMainAsset: true,
        label: 'bedroom',
      },
      {
        childType: 'room',
        entity: Room,
        relation: 'lodge',
        parentIdColumn: 'lodgeId',
        otherParentColumns: [],
        label: 'room',
      },
      {
        childType: 'parking',
        entity: Parking,
        relation: 'lodge',
        parentIdColumn: 'lodgeId',
        otherParentColumns: ['bedroomId', 'roomId'],
        label: 'parking',
      },
      {
        childType: 'amenity',
        entity: Amenity,
        relation: 'lodge',
        parentIdColumn: 'lodgeId',
        otherParentColumns: ['bedroomId', 'roomId'],
        label: 'amenity',
      },
      {
        childType: 'possession',
        entity: Possession,
        relation: 'lodge',
        parentIdColumn: 'lodgeId',
        otherParentColumns: ['bedroomId', 'roomId', 'amenityId', 'storageUnitId'],
        legacyParentColumns: ['assetId'],
        label: 'possession',
      },
    ],
  },
  bedroom: {
    entity: Bedroom,
    label: 'bedroom',
    children: [
      {
        childType: 'parking',
        entity: Parking,
        relation: 'bedroom',
        parentIdColumn: 'bedroomId',
        otherParentColumns: ['lodgeId', 'roomId'],
        label: 'parking',
      },
      {
        childType: 'amenity',
        entity: Amenity,
        relation: 'bedroom',
        parentIdColumn: 'bedroomId',
        otherParentColumns: ['lodgeId', 'roomId'],
        label: 'amenity',
      },
      {
        childType: 'possession',
        entity: Possession,
        relation: 'bedroom',
        parentIdColumn: 'bedroomId',
        otherParentColumns: ['lodgeId', 'roomId', 'amenityId', 'storageUnitId'],
        label: 'possession',
      },
    ],
  },
  room: {
    entity: Room,
    label: 'room',
    children: [
      {
        childType: 'parking',
        entity: Parking,
        relation: 'room',
        parentIdColumn: 'roomId',
        otherParentColumns: ['lodgeId', 'bedroomId'],
        label: 'parking',
      },
      {
        childType: 'amenity',
        entity: Amenity,
        relation: 'room',
        parentIdColumn: 'roomId',
        otherParentColumns: ['lodgeId', 'bedroomId'],
        label: 'amenity',
      },
      {
        childType: 'possession',
        entity: Possession,
        relation: 'room',
        parentIdColumn: 'roomId',
        otherParentColumns: ['lodgeId', 'bedroomId', 'amenityId', 'storageUnitId'],
        label: 'possession',
      },
    ],
  },
  storage: {
    entity: StorageUnit,
    label: 'storage unit',
    children: [
      {
        childType: 'possession',
        entity: Possession,
        relation: 'storage',
        parentIdColumn: 'storageUnitId',
        otherParentColumns: ['lodgeId', 'bedroomId', 'roomId', 'amenityId'],
        label: 'possession',
      },
    ],
  },
  amenity: {
    entity: Amenity,
    label: 'amenity',
    children: [
      {
        childType: 'possession',
        entity: Possession,
        relation: 'amenity',
        parentIdColumn: 'amenityId',
        otherParentColumns: ['lodgeId', 'bedroomId', 'roomId', 'storageUnitId'],
        label: 'possession',
      },
    ],
  },
};

export function normalizeAssetKey(value: string): AssetKey {
  const key = ASSET_ALIASES[String(value ?? '').trim().toLowerCase()];
  if (!key) {
    throw new Error(`Unsupported asset type: ${value}`);
  }
  return key;
}

export function getParentAssetDefinition(value: string): { key: ParentAssetKey; definition: ParentAssetDefinition } {
  const key = normalizeAssetKey(value) as ParentAssetKey;
  const definition = ASSET_RELATIONSHIPS[key];
  if (!definition) {
    throw new Error(`Asset type ${value} does not support child assets`);
  }
  return { key, definition };
}

export function getChildAssetDefinition(parentType: string, childType: string): ChildAssetDefinition {
  const { definition } = getParentAssetDefinition(parentType);
  const normalizedChild = normalizeAssetKey(childType);
  const child = definition.children.find(option => option.childType === normalizedChild);
  if (!child) {
    throw new Error(`${definition.label} does not support ${normalizedChild} assets`);
  }
  return child;
}
