import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Assets } from '@eland-property/entities/assets.entity';
import { resolveAssetAddress } from '@eland-property/interfaces/asset-address-resolver';
import { Amenity } from '@eland-property/entities/amenity.entity';
import { Bedroom } from '@eland-property/entities/bedroom.entity';
import { Lodge } from '@eland-property/entities/lodge.entity';
import { Parking } from '@eland-property/entities/parking.entity';
import type { Property } from '@eland-property/entities/property.entity';
import { StorageUnit } from '@eland-property/entities/storage.entity';
import {
    findPublicAssetPage,
    selectPublicPropertySummary,
    toPublicPropertySummary,
} from '@eland-property/utilities/public-pagination';
import { AssetType } from '@eland-property/types/asset-type.type';

const toPublicBedroom = (bedroom: Bedroom) => ({
    id: bedroom.id,
    propertyId: bedroom.propertyId,
    locationId: bedroom.locationId,
    bedroomSize: bedroom.bedroomSize,
    bedroomType: bedroom.bedroomType,
    floorNumber: bedroom.floorNumber,
    bedroomNumber: bedroom.bedroomNumber,
    status: bedroom.status,
    currency: bedroom.currency,
    price: bedroom.price,
    description: bedroom.description,
    leaseType: bedroom.leaseType,
    coverImageId: bedroom.coverImageId,
    coverThumbnailId: bedroom.coverThumbnailId,
});

const toPublicLodge = (lodge: Lodge) => ({
    id: lodge.id,
    propertyId: lodge.propertyId,
    unitNo: lodge.unitNo,
    size: lodge.size,
    lodgeNumber: lodge.lodgeNumber,
    floorNumber: lodge.floorNumber,
    currency: lodge.currency,
    description: lodge.description,
    price: lodge.price,
    status: lodge.status,
    leaseType: lodge.leaseType,
    coverImageId: lodge.coverImageId,
    coverThumbnailId: lodge.coverThumbnailId,
});

const toPublicParking = (parking: Parking) => ({
    id: parking.id,
    propertyId: parking.propertyId,
    slotNumber: parking.slotNumber,
    status: parking.status,
    vehicleType: parking.vehicleType,
    charge: parking.charge,
    chargeFrequency: parking.chargeFrequency,
    coverImageId: parking.coverImageId,
    coverThumbnailId: parking.coverThumbnailId,
});

const toPublicAmenity = (amenity: Amenity) => ({
    id: amenity.id,
    propertyId: amenity.propertyId,
    name: amenity.name,
    price: amenity.price,
    isPremium: amenity.isPremium,
    active: amenity.active,
    description: amenity.description,
    leaseType: amenity.leaseType,
    coverImageId: amenity.coverImageId,
    coverThumbnailId: amenity.coverThumbnailId,
});

const toPublicStorage = (storage: StorageUnit) => ({
    id: storage.id,
    propertyId: storage.propertyId,
    unitNumber: storage.unitNumber,
    price: storage.price,
    leaseType: storage.leaseType,
    width: storage.width,
    length: storage.length,
    height: storage.height,
    loadingType: storage.loadingType,
    doorHeight: storage.doorHeight,
    isClimateControlled: storage.isClimateControlled,
    hasElectricity: storage.hasElectricity,
    isFireSuppressed: storage.isFireSuppressed,
    driveUpAccess: storage.driveUpAccess,
    coverImageId: storage.coverImageId,
    coverThumbnailId: storage.coverThumbnailId,
});

@Injectable()
export class AssetsService {
    constructor(
        @InjectRepository(Assets) private readonly assetsRepository: Repository<Assets>,
        @InjectRepository(Bedroom) private readonly bedroomRepository: Repository<Bedroom>,
        @InjectRepository(Lodge) private readonly lodgeRepository: Repository<Lodge>,
        @InjectRepository(Parking) private readonly parkingRepository: Repository<Parking>,
        @InjectRepository(Amenity) private readonly amenityRepository: Repository<Amenity>,
        @InjectRepository(StorageUnit) private readonly storageRepository: Repository<StorageUnit>,
    ) {}

    async findPublicAssets(
        serviceType: AssetType,
        countryId: string,
        page: number,
        limit: number,
        propertyId?: string,
    ) {
        switch (serviceType) {
            case AssetType.BEDROOM:
                return findPublicAssetPage(this.bedroomRepository, 'bedroom', {
                    countryId,
                    page,
                    limit,
                    propertyId,
                    countryRelationPaths: [
                        'property.location.country',
                        'lodge.property.location.country',
                        'location.country',
                    ],
                }, toPublicBedroom);
            case AssetType.LODGE:
                return findPublicAssetPage(this.lodgeRepository, 'lodge', {
                    countryId, page, limit, propertyId,
                }, toPublicLodge);
            case AssetType.PARKING:
                return findPublicAssetPage(this.parkingRepository, 'parking', {
                    countryId,
                    page,
                    limit,
                    propertyId,
                    countryRelationPaths: [
                        'property.location.country',
                        'lodge.property.location.country',
                        'location.country',
                    ],
                }, toPublicParking);
            case AssetType.AMENITY:
                return findPublicAssetPage(this.amenityRepository, 'amenity', {
                    countryId, page, limit, propertyId,
                }, toPublicAmenity);
            case AssetType.STORAGE:
                return findPublicAssetPage(this.storageRepository, 'storage', {
                    countryId, page, limit, propertyId,
                }, toPublicStorage);
            default:
                throw new BadRequestException(`Unsupported public asset service type: ${serviceType}`);
        }
    }

    async findPublicAssetById(
        serviceType: AssetType,
        assetId: string,
        propertyId?: string,
    ) {
        switch (serviceType) {
            case AssetType.BEDROOM:
                return this.findPublicAsset(this.bedroomRepository, assetId, propertyId, toPublicBedroom);
            case AssetType.LODGE:
                return this.findPublicAsset(this.lodgeRepository, assetId, propertyId, toPublicLodge);
            case AssetType.PARKING:
                return this.findPublicAsset(this.parkingRepository, assetId, propertyId, toPublicParking);
            case AssetType.AMENITY:
                return this.findPublicAsset(this.amenityRepository, assetId, propertyId, toPublicAmenity);
            case AssetType.STORAGE:
                return this.findPublicAsset(this.storageRepository, assetId, propertyId, toPublicStorage);
            default:
                throw new BadRequestException(`Unsupported public asset service type: ${serviceType}`);
        }
    }

    private async findPublicAsset<TEntity extends { propertyId: string; property: Property }, TResult>(
        repository: Repository<TEntity>,
        assetId: string,
        propertyId: string | undefined,
        toPublicAsset: (asset: TEntity) => TResult,
    ) {
        const query = repository.createQueryBuilder('asset')
            .where('asset.id = :assetId', { assetId });
        selectPublicPropertySummary(query, 'asset');

        if (propertyId) {
            query.andWhere('asset.propertyId = :propertyId', { propertyId });
        }

        const asset = await query.getOne();
        if (!asset) {
            throw new NotFoundException('Public asset not found');
        }

        return {
            ...toPublicAsset(asset),
            property: toPublicPropertySummary(asset.property),
        };
    }

    async getUserAssets(userId: string, page = 1, limit = 20) {
        const [data, total] = await this.assetsRepository.findAndCount({
            where: { userId },
            order: { createdAt: 'DESC' },
            take: limit,
            skip: (page - 1) * limit
        });

        const populatedData = data.map((asset) => ({
            ...asset, 
            fullAddress: resolveAssetAddress(asset) // Passes perfectly because asset implements the interface
        }));

        return {
            code: 200,
            page,
            limit,
            totalCount: total,
            data: populatedData
        }
    }

    // get asset count for each asset type of a user
  async getAssetCounts(userId: string) {
    // use union query to get counts for each asset type
    const countsQuery = `
      SELECT 'property' AS "assetType", COUNT(*)::int AS "count"
      FROM "properties"
      WHERE "userId" = $1
      UNION ALL
      SELECT 'lodge' AS "assetType", COUNT(*)::int AS "count"
      FROM "lodges"
      WHERE "userId" = $2
      UNION ALL
      SELECT 'bedroom' AS "assetType", COUNT(*)::int AS "count"
      FROM "bedrooms"
      WHERE "userId" = $3
      UNION ALL
      SELECT 'parking' AS "assetType", COUNT(*)::int AS "count"
      FROM "parkings"
      WHERE "userId" = $4
      UNION ALL
      SELECT 'amenity' AS "assetType", COUNT(*)::int AS "count"
      FROM "amenities"
      WHERE "userId" = $5
      UNION ALL
      SELECT 'storage' AS "assetType", COUNT(*)::int AS "count"
      FROM "storage_units"
      WHERE "userId" = $6;
    `;
    
    const counts = await this.assetsRepository.query(countsQuery, [userId, userId, userId, userId, userId, userId]);

    return { status: 200, data: counts };
  }
}
