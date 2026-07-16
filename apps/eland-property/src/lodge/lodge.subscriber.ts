import { DataSource, EntitySubscriberInterface, EventSubscriber, InsertEvent, RemoveEvent, UpdateEvent } from 'typeorm';
import { Lodge } from '../entities/lodge.entity';
import { Assets } from '../entities/assets.entity';
import { AssetType } from '../types/asset-type.type';
import { Location } from '@eland-property/apps/eland-location/entities/location.entity';
import { AssetAddressResolver } from '@eland-property/interfaces/asset-address-resolver';
import { AddressSetup } from '@eland-property/types/address-setup';
import { resolveAssetAddress } from '@eland-property/interfaces/asset-address-resolver';

@EventSubscriber()
export class LodgeSubscriber implements EntitySubscriberInterface<Lodge> {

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
    return Lodge;
  }

  async afterInsert(event: InsertEvent<Lodge>) {
    const lodge = event.entity;
    const assetRepository = event.manager.getRepository(Assets);
    const locationRepository = event.manager.getRepository(Location); // Assuming you have a Location entity

    const location = await locationRepository.findOne({ 
      where: { id: lodge.locationId }, 
      relations: ['city', 'province', 'country'] 
    });
    
    const assetData = {
      addressSetup: lodge.addressSetup,
      streetNo: location?.streetNo || '',
      streetName: location?.streetName || '',
      cityName: location?.city?.name?.en || '',
      provinceName: location?.province?.name?.en || '', 
      zipcode: location?.zipcode || '',
      unitNo: lodge.unitNo,
      overrideZipCode: lodge.overrideZipCode
    } as AssetAddressResolver;

    // Create the shared asset record using data from the lodge and its relation
    const asset = assetRepository.create({
      type: AssetType.LODGE,
      userId: lodge.userId,
      ownerId: lodge.ownerId,
      description: lodge.description,
      locationId: lodge.locationId,
      address: resolveAssetAddress(assetData),
      ...assetData
    } as Partial<Assets>);

    asset.id = lodge.id;
    try{
        await assetRepository.save(asset);
    } catch (error) {
        console.error(`Failed to create asset for lodge ID ${lodge.id}:`, error);
    } 
  }

  async afterUpdate(event: UpdateEvent<Lodge>) {
    console.log('triggered afterUpdate for Lodge with ID:', event.entity);
    const lodge = event.entity;
    const assetRepository = event.manager.getRepository(Assets);
    const locationRepository = event.manager.getRepository(Location);

    const location = await locationRepository.findOne({ 
      where: { id: lodge.locationId }, 
      relations: ['city', 'province', 'country'] 
    });

    const assetData = {
      addressSetup: lodge.addressSetup,
      streetNo: location?.streetNo || '',
      streetName: location?.streetName || '',
      cityName: location?.city?.name?.en || '',
      provinceName: location?.province?.name?.en || '',
      zipcode: location?.zipcode || '',
      unitNo: lodge.unitNo,
      overrideZipCode: lodge.overrideZipCode
    } as AssetAddressResolver;

    try {
      await assetRepository.update({ id: lodge.id }, {
        description: lodge.description,
        locationId: lodge.locationId,
        address: resolveAssetAddress(assetData),
        ...assetData
      } as Partial<Assets>);
    } catch (error) {
      console.error(`Failed to update asset for lodge ID ${lodge.id}:`, error);
    }
  }

  async afterRemove(event: RemoveEvent<Lodge>) {
    // If a lodge is deleted, clean up the asset registry table
    if (event.entityId) {
      await event.manager.getRepository(Assets).delete(event.entityId);
    }
  }
}