import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lodge } from '../entities/lodge.entity';
import { Property } from '../entities/property.entity';
import { Album } from '@eland-album/entities/album.entity';
import { LodgeDto } from '../dto/lodge.dto';
import { LodgeResponseDto } from '../dto/loge-response.dto';
import { RpcException } from '@nestjs/microservices';
import { ElandLocationService, LocationDto, PropertyType } from '@eland-location';
import { Possession } from '@eland-property/entities/possession.entity';
import { ResourceAlbum } from '@eland-property/apps/album/entities/resource-album.entity';
import { LeaseLabel } from '@eland-property/types/leaseLabel.type';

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
        const foundLodge = await this.lodgeRepo.findOneBy({ id });
        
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
    async findAllLodges(propertyId: string, offset: number = 0, limit: number = 20): Promise<LodgeResponseDto> {   
        if (!propertyId) {
            this.logger.error("Cannot find lodges for this property. Missing the property id?");
            throw new BadRequestException("Property ID is required");
        }

        try {
            const [foundLodges, totalLodges] = await this.lodgeRepo.findAndCount({
                where: { property: { id: propertyId } },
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

            // 3. Create and save the new lodge
            const newPossession = this.possessionRepo.create({
                ...rest,
                userId,
                ownerId,
                propertyId,
                assetId: assetId || null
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

        if (String(possession.assetId) !== String(lodgeId)) {
            throw new BadRequestException("Possession does not belong to this lodge"); //
        }

        // 4. Update the property directly on the fetched instance
        possession.assetId = null;

        // 5. Save the instance directly rather than spreading it into a new object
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
                where: { assetId: lodgeId }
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
