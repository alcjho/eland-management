import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, Repository } from 'typeorm';
import { Lodge } from '../entities/lodge.entity';
import { Bedroom } from '../entities/bedroom.entity';
import { Parking } from '../entities/parking.entity';
import { Room } from '../entities/room.entity';
import { Amenity } from '../entities/amenity.entity';
import { Property } from '../entities/property.entity';
import { Album } from '@eland-album/entities/album.entity';
import { LodgeDto } from '../dto/lodge.dto';
import { LodgeResponseDto } from '../dto/loge-response.dto';
import { RpcException } from '@nestjs/microservices';
import { ElandLocationService, LocationDto, PropertyType } from '@eland-location';
import { Possession } from '@eland-property/entities/possession.entity';
import { ResourceAlbum } from '@eland-property/apps/album/entities/resource-album.entity';
import { LeaseLabel } from '@eland-property/types/leaseLabel.type';
import {
    LodgeAssetType,
    NormalizedLodgeAssetType,
    normalizeLodgeAssetType,
} from '../types/lodge-asset.type';
import {
    createPublicPage,
    selectPublicPropertySummary,
    toPublicPropertySummary,
    validatePublicPagination,
} from '../utilities/public-pagination';

@Injectable()
export class LodgeService {
    constructor(
        private readonly locationService: ElandLocationService,
        @InjectRepository(Lodge) private readonly lodgeRepo: Repository<Lodge>,
        @InjectRepository(Property) private readonly propertyRepo: Repository<Property>,
        @InjectRepository(Possession) private readonly possessionRepo: Repository<Possession>,
        @InjectRepository(ResourceAlbum) private readonly resourceAlbumRepo: Repository<ResourceAlbum>,
        private readonly logger: Logger
    ) {}

    async findOne(id: string): Promise<Lodge> {
        const foundLodge = await this.lodgeRepo.findOne({
            where: { id },
            relations: ['property', 'bedrooms', 'rooms', 'parkings', 'amenities', 'possessions'],
        });
        
        if (!foundLodge) {
            throw new NotFoundException('Lodge not found');
        }
        
        return foundLodge;
    }
    /**
     * Find all lodges for a property with pagination
     * @param propertyId 
     * @param offset 
     * @param limit 
     * @returns 
     */
    async findAllLodges(propertyId: string, offset: number = 0, limit: number = 20, showHiddenAssets: boolean = false): Promise<LodgeResponseDto> {   
        if (!propertyId) {
            this.logger.error("Cannot find lodges for this property. Missing the property id?");
            throw new BadRequestException("Property ID is required");
        }

        try {
            const where: any = { property: { id: propertyId } };
            if (!showHiddenAssets) {
                where.isMainAsset = true;
            }

            const [foundLodges, totalLodges] = await this.lodgeRepo.findAndCount({
                where,
                relations: ['property'],
                skip: offset,
                take: limit
            });

            if (totalLodges === 0) {
                return { 
                    status: 200, 
                    data: [],
                    message: "No lodges found for this property" 
                };
            } else if (offset >= totalLodges) {
                return { 
                    status: 200, 
                    data: [],
                    message: "No more lodges found for this property" 
                };
            }

            return { 
                status: 200, 
                data: foundLodges, 
                message: "Lodges fetched successfully" 
            };
        } catch (e) {
            return { status: 400, data: {} };
        }
    }

    async findPublicLodgeWithChildren(
        id: string,
        page: number,
        limit: number,
        propertyId?: string,
    ) {
        validatePublicPagination(page, limit);

        const lodgeQuery = this.lodgeRepo.createQueryBuilder('lodge')
            .where('lodge.id = :id', { id });
        if (propertyId) {
            lodgeQuery.andWhere('lodge.propertyId = :propertyId', { propertyId });
        }
        selectPublicPropertySummary(lodgeQuery, 'lodge');

        const lodge = await lodgeQuery.getOne();
        if (!lodge) {
            throw new NotFoundException('Lodge not found');
        }

        const skip = (page - 1) * limit;
        const [bedrooms, parkings, rooms, amenities] = await Promise.all([
            this.lodgeRepo.manager.getRepository(Bedroom).findAndCount({
                where: { lodge: { id } },
                order: { createdAt: 'DESC' },
                skip,
                take: limit,
            }),
            this.lodgeRepo.manager.getRepository(Parking).findAndCount({
                where: { lodge: { id } },
                order: { createdAt: 'DESC' },
                skip,
                take: limit,
            }),
            this.lodgeRepo.manager.getRepository(Room).findAndCount({
                where: { lodge: { id } },
                order: { createdAt: 'DESC' },
                skip,
                take: limit,
            }),
            this.lodgeRepo.manager.getRepository(Amenity).findAndCount({
                where: { lodgeId: id },
                order: { createdAt: 'DESC' },
                skip,
                take: limit,
            }),
        ]);

        return {
            status: 200,
            lodge: {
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
                property: toPublicPropertySummary(lodge.property),
            },
            children: {
                bedrooms: createPublicPage(bedrooms[0].map((bedroom) => ({
                    id: bedroom.id,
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
                })), bedrooms[1], page, limit),
                parkings: createPublicPage(parkings[0].map((parking) => ({
                    id: parking.id,
                    slotNumber: parking.slotNumber,
                    status: parking.status,
                    vehicleType: parking.vehicleType,
                    charge: parking.charge,
                    chargeFrequency: parking.chargeFrequency,
                    coverImageId: parking.coverImageId,
                    coverThumbnailId: parking.coverThumbnailId,
                })), parkings[1], page, limit),
                rooms: createPublicPage(rooms[0].map((room) => ({
                    id: room.id,
                    size: room.size,
                    type: room.type,
                    description: room.description,
                    status: room.status,
                    currency: room.currency,
                    price: room.price,
                    leaseType: room.leaseType,
                    coverImageId: room.coverImageId,
                    coverThumbnailId: room.coverThumbnailId,
                })), rooms[1], page, limit),
                amenities: createPublicPage(amenities[0].map((amenity) => ({
                    id: amenity.id,
                    name: amenity.name,
                    price: amenity.price,
                    isPremium: amenity.isPremium,
                    active: amenity.active,
                    description: amenity.description,
                    leaseType: amenity.leaseType,
                    coverImageId: amenity.coverImageId,
                    coverThumbnailId: amenity.coverThumbnailId,
                })), amenities[1], page, limit),
            },
        };
    }

    /**
     * Find a lodge by ID
     * @param id 
     * @returns 
     */
    async findLodgeById(id: string, propertyId: string): Promise<LodgeResponseDto> {
        if (!id) {
            this.logger.error("Cannot identify this lodge. Missing the lodge id");
            throw new BadRequestException("Lodge ID is required");
        }

        try {
            const foundLodge = await this.lodgeRepo.findOne({
                where: { id, propertyId },
                relations: ['property']
            });

            if (!foundLodge) {    
                return { 
                    status: 404, 
                    message: "Lodge not found", 
                    data: {} 
                };
            }

            return { 
                status: 200, 
                data: foundLodge, 
                message: "Lodge fetched successfully" 
            };
        } catch (e) {
            return { status: 400, data: {} };
        }
    }

    /**
     * Find album for a lodge
     * @param lodgeId 
     * @returns 
     */
    async findLodgeAlbum(lodgeId: string): Promise<LodgeResponseDto> {
        if (!lodgeId) {
            this.logger.error("Cannot identify this lodge. Missing the lodge id");
            throw new BadRequestException("Lodge ID is required");
        }

        try {
            const lodgeAlbum = await this.resourceAlbumRepo.findOne({ 
                where: { resourceId: lodgeId, resourceType: LeaseLabel.LODGE },
                relations: ['lodge']
            });

            return { 
                status: 200, 
                data: lodgeAlbum, 
                message: "Lodge album fetched successfully" 
            };
        } catch (e) {
            return { status: 400, data: {} };
        }
    }

    async addNewLodge(user: any, lodgeData: any): Promise<any> {
        const { propertyId, locationId, location, ...rest } = lodgeData;
        
        if (!propertyId) {
            this.logger.error("Cannot identify the property this lodge belongs to");
            throw new BadRequestException("Property ID is required");
        }

        if (!user || !user.id) {
            this.logger.error("Cannot add lodge without authenticated user");
            throw new BadRequestException("Authenticated user is required");
        }

        try {
            // 1. Verify property exists
            const property = await this.propertyRepo.findOne({ where: { id: propertyId } });
            if (!property) {
                throw new BadRequestException(`Property with ID ${propertyId} not found`);
            }

            // 2. Handle Location Logic (Deduplication)
            let finalLocationId = locationId;

            if (!finalLocationId && location) {
                // Check if this exact address already exists to avoid duplicates
                const locationDto = {
                    streetNo: location.street_number,
                    streetName: location.street_name,
                    city: location.city,
                    province: location.state,
                    zipcode: location.zip_code,
                    country: location.country || 'CA',
                    propertyType: PropertyType.RESIDENTIAL, 
                };
                
                const existingOrNewLocation = await this.locationService.createLocation(locationDto as any);
                finalLocationId = existingOrNewLocation.id;
            }
            

            // 3. Create and save the new lodge
            const newLodge = this.lodgeRepo.create({
                ...rest,
                propertyId: property.id,
                userId: user.id,
                ownerId: user.ownerId,
                locationId: finalLocationId // Links the lodge to the location
            });

            const savedLodge = await this.lodgeRepo.save(newLodge);
            
            return { 
                status: 201, 
                message: "Lodge added successfully", 
                data: savedLodge
            };
        } catch (e) {
            throw new BadRequestException(`Failed to add lodge: ${e}`);
        }
    }

    /**
     * Update a lodge
     * @param id 
     * @param data 
     * @returns 
     */
    async updateLodge(id: string, data: Partial<LodgeDto>): Promise<LodgeResponseDto> {
        if (!id) {
            this.logger.error("Cannot identify this lodge. Missing the lodge id");
            throw new BadRequestException("Lodge ID is required");
        }

        try {
            const lodge = await this.lodgeRepo.preload({
                id,
                ...data
            });

            if (!lodge) {
                throw new BadRequestException(`Lodge with ID ${id} not found`);
            }

            const updatedLodge = await this.lodgeRepo.save(lodge);

            return { status: 200, message: "Lodge updated successfully!", data: updatedLodge };
        } catch (e) {
            return { status: 400, data: {} };
        }
    }

    /**
     * Remove a lodge
     * @param id 
     * @returns 
     */
    async removeLodge(id: string): Promise<LodgeResponseDto> {
        try {
            const lodge = await this.lodgeRepo.findOne({ where: { id } });

            if (!lodge) {
                throw new BadRequestException("Lodge not found");
            }
            
            await this.lodgeRepo.remove(lodge);

            return { status: 200, message: "Lodge removed successfully", data: {} };
        } catch (e) {
            return { status: 400, data: {} };
        }
    }

    private normalizeAssetType(assetType: LodgeAssetType | string): NormalizedLodgeAssetType {
        try {
            return normalizeLodgeAssetType(assetType);
        } catch (e) {
            throw new BadRequestException(`Unsupported lodge asset type: ${assetType}`);
        }
    }

    private validateAssetIds(assetIds: string[]): string[] {
        if (!Array.isArray(assetIds) || assetIds.length === 0) {
            throw new BadRequestException('At least one asset ID is required');
        }

        const ids = [...new Set(assetIds.map((id) => String(id).trim()).filter(Boolean))];
        if (ids.length === 0) {
            throw new BadRequestException('At least one asset ID is required');
        }

        return ids;
    }

    private getLodgeAssetRepository(assetType: NormalizedLodgeAssetType): Repository<any> {
        switch (assetType) {
            case 'parking':
                return this.lodgeRepo.manager.getRepository(Parking);
            case 'bedroom':
                return this.lodgeRepo.manager.getRepository(Bedroom);
            case 'amenity':
                return this.lodgeRepo.manager.getRepository(Amenity);
            case 'possession':
                return this.possessionRepo;
        }
    }

    private getLodgeAssetLabel(assetType: NormalizedLodgeAssetType): string {
        switch (assetType) {
            case 'parking':
                return 'Parking';
            case 'bedroom':
                return 'Bedroom';
            case 'amenity':
                return 'Amenity';
            case 'possession':
                return 'Possession';
        }
    }

    private async findLodgeForAssetOperation(lodgeId: string): Promise<Lodge> {
        if (!lodgeId) {
            throw new BadRequestException('Lodge ID is required');
        }

        const lodge = await this.lodgeRepo.findOne({ where: { id: lodgeId } });
        if (!lodge) {
            throw new NotFoundException(`Lodge ${lodgeId} not found`);
        }

        return lodge;
    }

    private getAssetLodgeId(assetType: NormalizedLodgeAssetType, asset: any): string | undefined {
        const relationLodgeId = asset.lodge ? asset.lodge.id || asset.lodge : undefined;
        const lodgeId = assetType === 'possession'
            ? asset.lodgeId || relationLodgeId || asset.assetId
            : asset.lodgeId || relationLodgeId;

        return lodgeId ? String(lodgeId) : undefined;
    }

    private applyAssetLodge(
        assetType: NormalizedLodgeAssetType,
        asset: any,
        lodge: Lodge | null,
    ): void {
        const lodgeId = lodge ? lodge.id : null;

        asset.lodge = lodge;
        if ('lodgeId' in asset) {
            asset.lodgeId = lodgeId;
        }

        if (assetType === 'bedroom') {
            asset.isMainAsset = lodgeId === null;
        }

        if (assetType === 'possession') {
            asset.assetId = lodgeId;
            asset.isAssigned = lodgeId !== null;
        }
    }

    private validateAssetOwnership(asset: any, lodge: Lodge, label: string): void {
        if (String(asset.propertyId) !== String(lodge.propertyId)) {
            throw new BadRequestException(`${label} does not belong to this property`);
        }

        if (String(asset.ownerId) !== String(lodge.ownerId)) {
            throw new BadRequestException(`${label} does not belong to this owner`);
        }
    }

    async assignLodgeAssets(
        lodgeId: string,
        assetType: LodgeAssetType | string,
        assetIds: string[],
    ): Promise<any> {
        const type = this.normalizeAssetType(assetType);
        const ids = this.validateAssetIds(assetIds);
        const lodge = await this.findLodgeForAssetOperation(lodgeId);
        const repository = this.getLodgeAssetRepository(type);
        const label = this.getLodgeAssetLabel(type);
        const assets = await repository.find({ where: { id: In(ids) }, relations: ['lodge'] });
        const assetsById = new Map(assets.map((asset) => [String(asset.id), asset]));
        const missingIds = ids.filter((id) => !assetsById.has(id));

        if (missingIds.length > 0) {
            throw new BadRequestException(`${label} not found: ${missingIds.join(', ')}`);
        }

        const selectedAssets = ids.map((id) => assetsById.get(id));
        for (const asset of selectedAssets) {
            this.validateAssetOwnership(asset, lodge, `${label} ${asset.id}`);
            const currentLodgeId = this.getAssetLodgeId(type, asset);
            if (currentLodgeId && currentLodgeId !== String(lodge.id)) {
                throw new BadRequestException(`${label} ${asset.id} is already assigned to another lodge`);
            }
            this.applyAssetLodge(type, asset, lodge);
        }

        const savedAssets = await repository.save(selectedAssets);
        return {
            status: 200,
            message: `${label} assets assigned to lodge successfully`,
            data: savedAssets,
        };
    }

    async removeLodgeAssets(
        lodgeId: string,
        assetType: LodgeAssetType | string,
        assetIds: string[],
    ): Promise<any> {
        const type = this.normalizeAssetType(assetType);
        const ids = this.validateAssetIds(assetIds);
        const lodge = await this.findLodgeForAssetOperation(lodgeId);
        const repository = this.getLodgeAssetRepository(type);
        const label = this.getLodgeAssetLabel(type);
        const assets = await repository.find({ where: { id: In(ids) }, relations: ['lodge'] });
        const assetsById = new Map(assets.map((asset) => [String(asset.id), asset]));
        const missingIds = ids.filter((id) => !assetsById.has(id));

        if (missingIds.length > 0) {
            throw new BadRequestException(`${label} not found: ${missingIds.join(', ')}`);
        }

        const selectedAssets = ids.map((id) => assetsById.get(id));
        for (const asset of selectedAssets) {
            this.validateAssetOwnership(asset, lodge, `${label} ${asset.id}`);
            if (this.getAssetLodgeId(type, asset) !== String(lodge.id)) {
                throw new BadRequestException(`${label} ${asset.id} is not assigned to this lodge`);
            }
            this.applyAssetLodge(type, asset, null);
        }

        const savedAssets = await repository.save(selectedAssets);
        return {
            status: 200,
            message: `${label} assets removed from lodge successfully`,
            data: savedAssets,
        };
    }

    async getLodgeAssets(lodgeId: string, assetType: LodgeAssetType | string): Promise<any> {
        const type = this.normalizeAssetType(assetType);
        const lodge = await this.findLodgeForAssetOperation(lodgeId);
        const repository = this.getLodgeAssetRepository(type);
        const baseWhere = { propertyId: lodge.propertyId, ownerId: lodge.ownerId };
        const where = type === 'possession'
            ? [{ ...baseWhere, lodge: { id: lodge.id } }, { ...baseWhere, assetId: lodge.id }]
            : { ...baseWhere, lodge: { id: lodge.id } };
        const assets = await repository.find({ where, order: { createdAt: 'DESC' } });

        return {
            status: 200,
            message: `${this.getLodgeAssetLabel(type)} assets fetched successfully`,
            data: assets,
        };
    }

    async getAvailableLodgeAssets(lodgeId: string, assetType: LodgeAssetType | string): Promise<any> {
        const type = this.normalizeAssetType(assetType);
        const lodge = await this.findLodgeForAssetOperation(lodgeId);
        const repository = this.getLodgeAssetRepository(type);
        const where: any = {
            propertyId: lodge.propertyId,
            ownerId: lodge.ownerId,
            lodge: IsNull(),
        };

        if (type === 'possession') {
            where.assetId = IsNull();
        }

        const assets = await repository.find({ where, order: { createdAt: 'DESC' } });
        return {
            status: 200,
            message: `Available ${this.getLodgeAssetLabel(type).toLowerCase()} assets fetched successfully`,
            data: assets,
        };
    }

    async addLodgePossession(user, possesionData: any): Promise<any> {
        const { assetId, ...rest } = possesionData;
        const { id: userId, ownerId } = user;
        let propertyId;

        if(assetId){
            const lodge = await this.lodgeRepo.findOneBy({id: assetId});
            if(!lodge){
                throw new BadRequestException("Asset mismatch. Asset is not a lodge");
            }

            propertyId = lodge.propertyId;
        }

        try {
            if (!propertyId) {
                throw new BadRequestException(`Cannot find propertyId from lodge`);
            }

            const newPossession = this.possessionRepo.create({
                ...rest,
                userId,
                ownerId,
                propertyId,
                lodgeId: assetId || null,
                assetId: assetId || null,
                isAssigned: Boolean(assetId),
                isMainAsset: possesionData.isMainAsset ?? true,
            });

            const savedPossession = await this.possessionRepo.save(newPossession);

            return { 
                status: 201, 
                message: `Possession added to lodge ${assetId}`, 
                data: savedPossession
            };
        } catch (e) {
            this.logger.error(`Failed to add possession:`, e);
            return { status: 400, data: {} };
        }
    }

    /**
     * Remove a lodge
     * @param id
     * @param possessionId 
     * @returns 
     */
    async removeLodgePossession(lodgeId: string, possessionId: string): Promise<any> {
    try {
        const possession = await this.possessionRepo.findOne({ 
            where: { id: possessionId } 
        });

        if (!possession) {
            throw new BadRequestException(`Possession ${possessionId} not found.`); //
        }

        const currentLodgeId = this.getAssetLodgeId('possession', possession);
        if (currentLodgeId !== String(lodgeId)) {
            throw new BadRequestException("Possession does not belong to this lodge"); //
        }

        this.applyAssetLodge('possession', possession, null);
        const saved = await this.possessionRepo.save(possession);

        return { 
            status: 200, 
            message: "Possession removed from lodge successfully", 
            data: saved 
        };
    } catch (e) {
        throw new BadRequestException(`Operation failed: ${e}`); //
    }
}

    async getLodgePossession(lodgeId: string){
        if (!lodgeId) {
            this.logger.error("Cannot identify this lodge. Lodge id missing");
            throw new BadRequestException("Lodge ID is required");
        }

        try {
            const possessions = await this.possessionRepo.find({ 
                where: [
                    { lodgeId },
                    { assetId: lodgeId },
                ],
            });

            return { 
                status: 200, 
                data: possessions, 
                message: "Possessions has been found" 
            };
        } catch (e) {
            throw new Error("Failed to fetch possessions from this lodge")
        }
    }
}
