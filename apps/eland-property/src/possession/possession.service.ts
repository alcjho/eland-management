import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { Possession } from '@eland-property/entities/possession.entity';
import { Property } from '@eland-property/entities/property.entity';
import { LeaseLabel } from '@eland-property/types/leaseLabel.type';

const logger = new Logger();

@Injectable()
export class PossessionService {
    constructor(
        @InjectRepository(Possession) private readonly possessionRepo: Repository<Possession>,
        @InjectRepository(Property) private readonly propertyRepo: Repository<Property>
    ) {}

    async findPropertyPossessions(context: any, propertyId: string, showHiddenAssets: boolean = false) {
        if (!propertyId) {
            logger.error('Cannot identify the property these possessions belong to');
            throw new BadRequestException('Property ID is required');
        }

        const where: FindOptionsWhere<Possession> = {
            propertyId,
            ownerId: context?.ownerId
        };
        if (!showHiddenAssets) {
            where.isMainAsset = true;
        }

        const foundPossessions = await this.possessionRepo.find({ where });

        return { status: 200, data: foundPossessions };
    }

    async addNewPossession(context: any, possessionData: any) {
        const { id: userId, ownerId } = context ?? {};
        const { propertyId, id, property, ...rest } = possessionData ?? {};

        if (!propertyId) {
            logger.error('Cannot identify the property this possession belongs to');
            throw new BadRequestException('Property ID is required');
        }

        const existingProperty = await this.propertyRepo.findOne({ where: { id: propertyId } });
        if (!existingProperty) {
            throw new BadRequestException(`Property with ID ${propertyId} not found`);
        }

        const newPossession = this.possessionRepo.create({
            ...rest,
            propertyId,
            userId,
            ownerId,
            isAssigned: false,
            isMainAsset: possessionData.isMainAsset ?? false,
            leaseLabel: possessionData.leaseLabel ?? LeaseLabel.POSSESSION
        });

        const savedPossession = await this.possessionRepo.save(newPossession);

        return {
            status: 201,
            message: 'Possession added successfully',
            data: savedPossession
        };
    }

    async updatePossession(context: any, possessionId: string, possessionData: Partial<Possession>) {
        if (!possessionId) {
            throw new BadRequestException('Possession ID is required');
        }

        const possession = await this.possessionRepo.findOne({
            where: { id: possessionId, ownerId: context?.ownerId }
        });

        if (!possession) {
            throw new BadRequestException(`Possession with ID ${possessionId} not found`);
        }

        const { id, property, ownerId, userId, isAssigned, ...updates } = possessionData as any;
        const updatedPossession = await this.possessionRepo.save({ ...possession, ...updates });

        return {
            status: 200,
            message: 'Possession updated successfully',
            data: updatedPossession
        };
    }

    async removePossession(context: any, possessionId: string) {
        const possession = await this.possessionRepo.findOne({
            where: { id: possessionId, ownerId: context?.ownerId }
        });

        if (!possession) {
            throw new BadRequestException('Possession not found');
        }

        await this.possessionRepo.delete(possessionId);

        return { status: 200, message: 'Possession removed successfully' };
    }

    async findPossession(possessionId: string) {
        const possession = await this.possessionRepo.findOne({ where: { id: possessionId } });

        return { status: 200, data: possession };
    }
}
