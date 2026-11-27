import { ElandLocationService } from '@eland-location/services';
import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { Bedroom } from '@eland-property/entities/bedroom.entity';
import { Property } from '@eland-property/entities/property.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { BedroomResponseDto } from '@eland-property/dto/bedroom-response.dto';
import { validatePublicPagination } from '../utilities/public-pagination';


@Injectable()
export class BedroomService {
    constructor(
            private readonly locationService: ElandLocationService,
            @InjectRepository(Bedroom) private readonly bedroomRepo: Repository<Bedroom>,
            @InjectRepository(Property) private readonly propertyRepo: Repository<Property>,
            private readonly logger: Logger
        ) {}

    // List property bedrooms method
    async findAllBedrooms(propertyId: string, offset: number = 0, limit: number = 100, showHiddenAssets: boolean = false): Promise<BedroomResponseDto> {
        const where: FindOptionsWhere<Bedroom> = { propertyId };
        if (!showHiddenAssets) {
            where.isMainAsset = true;
        }

        const bedrooms = await this.bedroomRepo.find({
            where,
            skip: offset,
            take: limit,
        });
        return { 
            status: 200, 
            data: bedrooms 
        }; 
    }

    async addNewBedroom(bedroomData: any): Promise<any> {
        const { propertyId, locationId, location, ...rest } = bedroomData;

        if (!propertyId) {
            throw new BadRequestException("Property ID is required");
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
                    propertyType: 'residential', 
                };

                // Assuming your locationService.createLocation handles the 'Find or Create' logic 
                // internally. If it doesn't, you can call a find method first.
                const existingOrNewLocation = await this.locationService.createLocation(locationDto as any);
                finalLocationId = existingOrNewLocation.id;
            }

            // 3. Create and save the new bedroom
            const newBedroom = this.bedroomRepo.create({
                ...rest,
                property,
                isMainAsset: bedroomData.lodgeId ? false : (bedroomData.isMainAsset ?? true),
                locationId: finalLocationId, // Links the bedroom to the location
            });

            const savedBedroom = await this.bedroomRepo.save(newBedroom);
            
            return { 
                status: 201, 
                message: "Bedroom added successfully", 
                data: savedBedroom
            };
        } catch (e) {
            // This is vital to stop it from being "silent"
            this.logger.error(`Failed to add bedroom:`, e); 
            return { status: 400, message: e, data: {} };
        }
    }

    /**
         * Remove a bedroom
         * @param id 
         * @returns 
         */
        async removeBedroom(id: string): Promise<BedroomResponseDto> {
            try {
                const bedroom = await this.bedroomRepo.findOne({ where: { id } });
    
                if (!bedroom) {
                    throw new BadRequestException("Bedroom not found");
                }
    
                await this.bedroomRepo.delete(id);
    
                return { status: 200, message: "Bedroom removed successfully", data: {} };
            } catch (e) {
                return { status: 400, data: {} };
            }
        }

        async updateBedroom(id: string, propertyId: string, data: Partial<Bedroom>): Promise<BedroomResponseDto> {
            try {
                const bedroom = await this.bedroomRepo.findOne({ where: { id, propertyId } }); 
                if (!bedroom) {
                    throw new BadRequestException("Bedroom not found");
                }
                const mergedBedroom = { ...bedroom, ...data };
                if (mergedBedroom.lodgeId) {
                    mergedBedroom.isMainAsset = false;
                }
                const updatedBedroom = await this.bedroomRepo.save(mergedBedroom);
                return { status: 200, message: "Bedroom updated successfully!", data: updatedBedroom };
            } catch (e) {
                this.logger.error(`Failed to update bedroom:`, e);
                return { status: 400, data: {} };
            }
        }
    
}
