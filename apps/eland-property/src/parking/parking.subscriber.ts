import { DataSource, EntitySubscriberInterface, EventSubscriber, InsertEvent, RemoveEvent, UpdateEvent } from 'typeorm';
import { Assets } from '../entities/assets.entity';
import { AssetType } from '../types/asset-type.type';
import { Location } from '@eland-property/apps/eland-location/entities/location.entity';
import { AssetAddressResolver } from '@eland-property/interfaces/asset-address-resolver';
import { AddressSetup } from '@eland-property/types/address-setup';
import { resolveAssetAddress } from '@eland-property/interfaces/asset-address-resolver';
import { Parking } from '@eland-property/entities/parking.entity';

@EventSubscriber()
export class ParkingSubscriber implements EntitySubscriberInterface<Parking> {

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
    return Parking;
  }

  async afterInsert(event: InsertEvent<Parking>) {
    const parking = event.entity;
    const assetRepository = event.manager.getRepository(Assets);
    const locationRepository = event.manager.getRepository(Location); // Assuming you have a Location entity

    const location = await locationRepository.findOne({ 
      where: { id: parking.locationId }, 
      relations: ['city', 'province', 'country'] 
    });
    
    const assetData = {
      addressSetup: parking.addressSetup,
      streetNo: location?.streetNo || '',
      streetName: location?.streetName || '',
      cityName: location?.city?.name?.en || '',
      provinceName: location?.province?.name?.en || '', 
      zipcode: location?.zipcode || '',
      unitNo: parking.unitNo,
      overrideZipCode: parking.overrideZipCode
    } as AssetAddressResolver;

    // Create the shared asset record using data from the parking and its relation
    const asset = assetRepository.create({
      type: AssetType.LODGE,
      userId: parking.userId,
      ownerId: parking.ownerId,
      locationId: parking.locationId,
      address: resolveAssetAddress(assetData),
      coverImage: parking.coverImageId,
      ...assetData
    } as Partial<Assets>);

    asset.id = parking.id;
    try{
        await assetRepository.save(asset);
    } catch (error) {
        console.error(`Failed to create asset for parking ID ${parking.id}:`, error);
    } 
  }

  async afterUpdate(event: UpdateEvent<Parking>) {
    console.log('triggered afterUpdate for Parking with ID:', event.entity);
    const parking = event.entity;
    const assetRepository = event.manager.getRepository(Assets);
    const locationRepository = event.manager.getRepository(Location);

    const location = await locationRepository.findOne({ 
      where: { id: parking.locationId }, 
      relations: ['city', 'province', 'country'] 
    });

    const assetData = {
      addressSetup: parking.addressSetup,
      streetNo: location?.streetNo || '',
      streetName: location?.streetName || '',
      cityName: location?.city?.name?.en || '',
      provinceName: location?.province?.name?.en || '',
      zipcode: location?.zipcode || '',
      unitNo: parking.unitNo,
      overrideZipCode: parking.overrideZipCode
    } as AssetAddressResolver;

    try {
      await assetRepository.update({ id: parking.id }, {
        description: parking.description,
        locationId: parking.locationId,
        address: resolveAssetAddress(assetData),
        coverImage: parking.coverImageId,
        ...assetData
      } as Partial<Assets>);
    } catch (error) {
      console.error(`Failed to update asset for parking ID ${parking.id}:`, error);
    }
  }

  async afterRemove(event: RemoveEvent<Parking>) {
    // If a parking is deleted, clean up the asset registry table
    if (event.entityId) {
      await event.manager.getRepository(Assets).delete(event.entityId);
    }
  }
}