import { DataSource, EntitySubscriberInterface, EventSubscriber, InsertEvent, RemoveEvent, UpdateEvent } from 'typeorm';
import { Assets } from '../entities/assets.entity';
import { AssetType } from '../types/asset-type.type';
import { Location } from '@eland-property/apps/eland-location/entities/location.entity';
import { AssetAddressResolver } from '@eland-property/interfaces/asset-address-resolver';
import { AddressSetup } from '@eland-property/types/address-setup';
import { resolveAssetAddress } from '@eland-property/interfaces/asset-address-resolver';
import { StorageUnit } from '@eland-property/entities/storage.entity';

@EventSubscriber()
export class StorageSubscriber implements EntitySubscriberInterface<StorageUnit> {

  constructor(private dataSource: DataSource) {
    this.dataSource.subscribers.push(this);
  }
  addressSetup: AddressSetup;
  streetNo: string;
  streetName: string;
  cityName: string;
  provinceName: string;
  zipcode: string;
  unitNo?: string;
  overrideZipCode?: string;

  listenTo() {
    return StorageUnit;
  }

  async afterInsert(event: InsertEvent<StorageUnit>) {
    const storage = event.entity;
    const assetRepository = event.manager.getRepository(Assets);
    const locationRepository = event.manager.getRepository(Location); // Assuming you have a Location entity

    const location = await locationRepository.findOne({ 
      where: { id: storage.locationId }, 
      relations: ['city', 'province', 'country'] 
    });
    
    const assetData = {
      addressSetup: storage.addressSetup,
      streetNo: location?.streetNo || '',
      streetName: location?.streetName || '',
      cityName: location?.city?.name?.en || '',
      provinceName: location?.province?.name?.en || '', 
      zipcode: location?.zipcode || '',
      unitNo: storage.unitNo,
      overrideZipCode: storage.overrideZipCode
    } as AssetAddressResolver;

    // Create the shared asset record using data from the storage and its relation
    const asset = assetRepository.create({
      type: AssetType.LODGE,
      userId: storage.userId,
      ownerId: storage.ownerId,
      locationId: storage.locationId,
      address: resolveAssetAddress(assetData),
      coverImage: storage.coverImageId,
      ...assetData
    } as Partial<Assets>);

    asset.id = storage.id;
    try{
        await assetRepository.save(asset);
    } catch (error) {
        console.error(`Failed to create asset for storage ID ${storage.id}:`, error);
    } 
  }

  async afterUpdate(event: UpdateEvent<StorageUnit>) {
    console.log('triggered afterUpdate for StorageUnit with ID:', event.entity);
    const storage = event.entity;
    const assetRepository = event.manager.getRepository(Assets);
    const locationRepository = event.manager.getRepository(Location);

    const location = await locationRepository.findOne({ 
      where: { id: storage.locationId }, 
      relations: ['city', 'province', 'country'] 
    });

    const assetData = {
      addressSetup: storage.addressSetup,
      streetNo: location?.streetNo || '',
      streetName: location?.streetName || '',
      cityName: location?.city?.name?.en || '',
      provinceName: location?.province?.name?.en || '',
      zipcode: location?.zipcode || '',
      unitNo: storage.unitNo,
      overrideZipCode: storage.overrideZipCode
    } as AssetAddressResolver;

    try {
      await assetRepository.update({ id: storage.id }, {
        description: storage.description,
        locationId: storage.locationId,
        address: resolveAssetAddress(assetData),
        coverImage: storage.coverImageId,
        ...assetData
      } as Partial<Assets>);
    } catch (error) {
      console.error(`Failed to update asset for storage ID ${storage.id}:`, error);
    }
  }

  async afterRemove(event: RemoveEvent<StorageUnit>) {
    // If a storage is deleted, clean up the asset registry table
    if (event.entityId) {
      await event.manager.getRepository(Assets).delete(event.entityId);
    }
  }
}