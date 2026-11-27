import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { FindOptionsWhere, Repository } from 'typeorm';
import { Amenity } from '@eland-property/entities/amenity.entity';
import { Feature } from '@eland-property/entities/feature.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { AmenityFeature } from '@eland-property/entities/amenity-features.entity';

@Injectable()
export class AmenityService {
    constructor(
                @InjectRepository(Feature) private readonly featureRepo: Repository<Feature>,
                @InjectRepository(Amenity) private readonly amenityRepo: Repository<Amenity>,
                @InjectRepository(AmenityFeature) private readonly amenityFeatureRepo: Repository<AmenityFeature>,
                private readonly logger: Logger
            ) {}

    async getAmenities(propertyId: string, showHiddenAssets: boolean = false): Promise<Amenity[]> {
        const where: FindOptionsWhere<Amenity> = { propertyId };
        if (!showHiddenAssets) {
            where.isMainAsset = true;
        }

        const amenities = await this.amenityRepo.find({
            where,
            relations: ['features']
        });
        return amenities;
    }   

    // Add new feature as one-to-many relationship
    async addNewFeature(context: any, featureData: any): Promise<any> {
        const { name, icon, description, extra_cost, active} = featureData;
        const newFeature = this.featureRepo.create({
            name,
            icon,
            description,
            extra_cost,
            active
        });

        newFeature.userId = context?.id;
        return await this.featureRepo.save(newFeature);
    }

    // Update feature by ID
    async updateFeature(featureId: string, featureData: any): Promise<any> {
        const feature = await this.featureRepo.findOne({ where: { id: featureId } });   
        if (!feature) {
            throw new Error('Feature not found');
        }
        Object.assign(feature, featureData);
        return await this.featureRepo.save(feature);
    }

    // Delete a feature by ID
    async deleteFeature(featureId: string): Promise<void> {
        const feature = await this.featureRepo.findOne({ where: { id: featureId } });
        if (!feature) {
            throw new Error('Feature not found');
        }
        await this.featureRepo.remove(feature);
    }


    // Add new amenity
    async addNewAmenity(amenityData: any): Promise<any> {
        if(!amenityData.propertyId){
            throw new Error('PropertyId is missing for amenity addition');
        }
        const newAmenity = this.amenityRepo.create({
           ...amenityData,
           isMainAsset: amenityData.isMainAsset ?? true,
        });
        return await this.amenityRepo.save(newAmenity);
    }

    // Update amenity by ID and property ID
    async updateAmenity(amenityId: string, amenityData: any): Promise<any> {
        const amenity = await this.amenityRepo.findOne({
             where: { id: amenityId, propertyId: amenityData.propertyId }, 
             relations: ['features'] 
        });

        if (!amenity) {
            throw new Error('Amenity not found');
        }

        // if (amenityData.features && Array.isArray(amenityData.features)) {
        //     amenityData.features = amenityData.features.map(id => ({ id }));
        // }

        Object.assign(amenity, amenityData);
        return await this.amenityRepo.save(amenity);
    }

    // Delete an amenity by ID and property ID
    async deleteAmenity(amenityId: string): Promise<any> {
        const amenity = await this.amenityRepo.findOne({ where: { id: amenityId } });
        if (!amenity) {
            throw new Error('Amenity not found');
        }
        return await this.amenityRepo.remove(amenity);
    }


    /**
     * Link a Feature to an Amenity
     * If the feature data have an ID, we assume it's an existing feature and we link it.
     * otherwise, we create a new feature and link it to the amenity.
     * @param propertyId String
     * @param amenityId String
     * @param featureData Object
     * @returns Amenity with the new linked feature
     */
    async addFeatureToAmenity(context: any, amenityId: string, featureData: any = null): Promise<Amenity> {
        const amenity = await this.amenityRepo.findOne({ 
            where: { id: amenityId },
            relations: ['features'] 
        });

        if (!amenity) {
            throw new BadRequestException('Amenity not found');
        }

        let feature: Feature;

        if (featureData?.id) {
            // 1. Fetch the existing entity
            const existingFeature = await this.featureRepo.findOne({ where: { id: featureData.id } });
            if (!existingFeature) {
                throw new BadRequestException('Feature not found');
            }

            // 2. Update the entity instance specifically using Object.assign 
            // This keeps the entity metadata intact unlike the spread operator
            feature = Object.assign(existingFeature, featureData);
        } else {
            feature = await this.addNewFeature(context, featureData);
        }

        feature.userId = context?.id;

        // 3. CRITICAL: Save the feature directly to update its attributes (name, cost, etc.)
        await this.featureRepo.save(feature);

        // 4. Check if the link exists. If it does, we just return the amenity since we already updated the feature attributes above.
        const isAlreadyLinked = amenity.features.some(f => f.id === feature.id);
        
        if (!isAlreadyLinked) {
            amenity.features.push(feature);
            // 5. Save the amenity to create the relationship in the join table
            return await this.amenityRepo.save(amenity);
        }

        return amenity;
    }

    /**
     * Unlink a Feature from an Amenity (Delete the relationship)
     */
    async removeFeatureFromAmenity(amenityId: string, featureId: string): Promise<Amenity> {
        const amenity = await this.amenityRepo.findOne({ 
            where: { id: amenityId },
            relations: ['features'] 
        });

        if (!amenity) {
            throw new Error('Amenity not found');
        }

        // Filter out the feature to be removed
        amenity.features = amenity.features.filter(f => f.id !== featureId);

        return await this.amenityRepo.save(amenity);
    }

    /**
     * Bulk Set Features (e.g. from a multi-select dropdown)
     */
    async setAmenityFeatures(amenityId: string, featureIds: string[]): Promise<Amenity> {
        const amenity = await this.amenityRepo.findOne({ where: { id: amenityId } });
        const features = await this.featureRepo.findByIds(featureIds);

        if (!amenity) throw new Error('Amenity not found');
        
        amenity.features = features;
        return await this.amenityRepo.save(amenity);
    }

    /**
     * 
     * @param amenityId 
     * @returns 
     */
    async getAmenityFeatures(propertyId: string, amenityId: string): Promise<Feature[]> {
        // create query and join features and log query for debugging
        const query = this.featureRepo.createQueryBuilder('feature')
            .innerJoin(
                'feature.amenities', 
                'amenity', 
                'amenity.id = :amenityId AND amenity.propertyId = :propertyId', 
                { amenityId, propertyId }
            ).where('feature.active = :active', { active: true });
        
        return query.getMany();
    }

    /**
     * Get All features (active and inactive) for a property (for dropdowns, etc.)
     */
    async getAllFeatures(context: any): Promise<Feature[]> {
        // return all features within the user context but also return amenityId and featureId from the relation table if they exist for the property to allow frontend to pre-select linked features in dropdowns, etc.
        // I don't have a propertyId in the context, so I will just return all features for the user and let the frontend handle filtering by property and pre-selecting linked features based on the amenity features endpoint which returns linked features for a specific amenity and property.
            const userId = context?.id;
            const query = this.featureRepo.createQueryBuilder('feature')
                .leftJoinAndSelect('feature.amenities', 'amenity')
                .leftJoinAndSelect('amenity.features', 'amenityFeature')
                .where('feature.userId = :userId', { userId })
                .orderBy('feature.createdAt', 'DESC');
        
        return await query.getMany();
    }
}
