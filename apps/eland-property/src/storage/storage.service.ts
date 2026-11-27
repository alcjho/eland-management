import { Property } from '@eland-property/entities/property.entity';
import { StorageUnit } from '@eland-property/entities/storage.entity';
import { BadRequestException, Inject, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';

const logger = new Logger();

@Injectable()
export class StorageService {
    constructor(
        @InjectRepository(StorageUnit) private readonly storageRepo: Repository<StorageUnit>,
        @InjectRepository(Property) private readonly propertyRepo: Repository<Property>
    ){}

    /**
     * Add a new storage to a property
     */
    async addNewStorage(context: any, storageData: any) {
        const { id: userId, ownerId } = context
        const { propertyId, lodgeId, locationId, location, ...rest } = storageData;

        if (!propertyId) {
            logger.error("Cannot identify the property this parking belongs to");
            throw new BadRequestException("Property ID is required");
        }

        try {
            
            // 2. Verify property exists
            const property = await this.propertyRepo.findOne({ where: { id: propertyId } });
            if (!property) {
                logger.error(`Property with ID ${propertyId} not found`);
            }

            // 4. Create a new parking with relationships
            const newStorage = this.storageRepo.create({
                ...rest,
                propertyId,
                userId,
                ownerId
                
            });

            const savedStorage = await this.storageRepo.save(newStorage);

            return {
                status: 201,
                message: "Storage added successfully",
                data: savedStorage
            };

        } catch (e) {
            logger.error(`Failed to add storage: ${e}`);
        }
    }

    /**
     * Update an existing parking
     * @param storageId 
     * @param storageData 
     * @returns 
     */
    async upateStorage(context: any, storageId: string, storageData: Partial<Storage>) {

        if (!storageData.propertyId) {
            logger.error("Property Id is missing for storage unit update");
            throw new BadRequestException("A property ID is required");
        }

        const storage = await this.storageRepo.findOne({ 
            where: { 
                id: storageId, 
                ownerId: context.ownerId 
            }
        });

        if (!storage) {
            throw new BadRequestException(`Storage with ID ${storageId} not foundr`);
        }

        const updatedStorage = await this.storageRepo.save({ ...storage, ...storageData });

        return { status: 200, message: "Storage updated successfully!", data: updatedStorage };
    }

    /**
     * Remove a parking from a property
     * @param storageId 
     * @returns 
     */
    async removeStorage(context: any, storageId: string) {
        const storage = await this.storageRepo.findOne(
            { where: { 
                id: storageId, 
                ownerId: context.ownerId 
            } 
        });
        
        if (!storage) {
            throw new BadRequestException("Storage not found");
        }

        await this.storageRepo.delete(storageId);

        return { status: 200, message: "storage removed successfully" };
    }

    /**
     * Find all storage for an owner
     * @param context 
     * @returns 
     */
    async findOwnerStorage(context: any) {

        const foundStorage = await this.storageRepo.find({
            where: { ownerId: context?.ownerId }
        });

        return { status: 200, data: foundStorage };
    }

    /**
     * Find all storage for an owner
     * @param context 
     * @returns 
     */
    async findPropertyStorage(context: any, propertyId: string, showHiddenAssets: boolean = false) {
        const where: FindOptionsWhere<StorageUnit> = {
            propertyId,
            ownerId: context.ownerId
        };
        if (!showHiddenAssets) {
            where.isMainAsset = true;
        }

        const foundStorage = await this.storageRepo.find({ where });

        return { status: 200, data: foundStorage };
    }

    /**
     * Find a specific storage by ID
     * @param storageId 
     * @returns 
     */
    async findStorage(storageId: string) {
        const foundStorage = await this.storageRepo.findOne({
            where: { id: storageId },
            relations: ['property']
        });

        return { status: 200, data: foundStorage };
    }
}
