import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { DataSource } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';

// Entities (Reflecting your SQL Migration)
import { Property } from './entities/property.entity';

// DTOs
import { PropertyDto } from './dto/property.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';
import { ElandLocationService } from './apps/eland-location/eland-location.service';
import { toPublicLocationSummary } from './utilities/public-pagination';

@Injectable()
export class ElandPropertyService {
  private readonly logger = new Logger(ElandPropertyService.name);

  constructor(
    @InjectRepository(Property) private propertyRepo: Repository<Property>,
    private dataSource: DataSource, // Inject DataSource for raw queries
    
    private readonly locationService: ElandLocationService, // Inject location service
  ) {}

  /**
   * Adds a new property. In SQL, enums are handled at the DB level.
   */
  async addNewProperty(propertyData: PropertyDto) {
    // destructure early so we can ignore invalid ids
    const { id, location, locationId, ...rest } = propertyData as any;
    // add location if provided
    if(location && !locationId) {
      location.id = uuidv4(); // Ensure location has an ID
      const result = await this.locationService.createLocation(location);
      if(result?.id) {
        rest.locationId = result.id;
      }else if(locationId) {
        rest.locationId = locationId;
      } else {
        throw new BadRequestException('Failed to create location for this property');
      }
    }
    console.log('Adding new property with data:', rest);
    if(!rest.locationId) {
      throw new BadRequestException('Location ID is required to create a property');
    }
    
    const newProperty = (this.propertyRepo.create({
      id: uuidv4(),
      ...rest
    }) as unknown) as Property;

    const savedProperty = await this.propertyRepo.save(newProperty);
    if(!savedProperty) {
      this.logger.debug(`Failed to create new property`);
      // remove location if it was created but property save failed to avoid orphaned location
      if(rest.locationId) {
        await this.locationService.removeLocation(rest.locationId);
      }
      throw new BadRequestException('Failed to create property');
    }
    
    return { status: 201, data: savedProperty };
  }

  
  /**
   * Updates property using TypeORM's preload for partial updates.
   */
  async updateProperty(id: string, data: UpdatePropertyDto) {
    const { location, locationId, ...rest } = data as any;
    let updatedLocationId = locationId;

    if (location) {
      if (!updatedLocationId) {
        const existingProperty = await this.propertyRepo.findOne({
          where: { id },
          select: ['locationId'],
        });
        updatedLocationId = existingProperty?.locationId;
      }

      if (updatedLocationId) {
        await this.locationService.updateLocation(updatedLocationId, location);
      } else {
        const createdLocation = await this.locationService.createLocation(location);
        if (!createdLocation?.id) {
          throw new BadRequestException('Failed to create location for this property');
        }
        updatedLocationId = createdLocation.id;
      }
    }

    if (updatedLocationId) {
      rest.locationId = updatedLocationId;
    }

    const property = await this.propertyRepo.preload({
      id,
      ...rest,
    });

    if (!property) {
      throw new BadRequestException(`Oops! cannot find this property : ${id}`);
    }

    const updated = await this.propertyRepo.save(property);
    return { status: 200, data: updated };
  }

  async removeProperty(propertyId: string) {
  // 1. Fetch with relations to capture the state before deletion
  const property = await this.propertyRepo.findOne({ 
      where: { id: propertyId },
      relations: ['lodges'] 
  });

  if (!property) {
    throw new NotFoundException(`Property with ID ${propertyId} not found`);
  }

  const impactedCount = property.lodges?.length ?? 0;

  // 2. Perform the deletion
  // Using .delete() is faster than .remove() as it doesn't trigger entity hooks
  await this.propertyRepo.delete(propertyId);

  return {
    propertyDeleted: 1,
    lodgesImpacted: impactedCount,
    status: 'Success'
  };
}

  /**
   * Retrieves all properties for a user, including their associated lodges.
   */
  async listMyProperties(userId: string) {
    const properties = await this.propertyRepo.find({
      where: { userId },
      relations: ['location']
    });
      
    return { status: 200, data: properties };
  }

  async listPublicProperties(
    countryId: string,
    page: number,
    limit: number,
  ) {
    if (page < 1 || limit < 1 || limit > 100) {
      throw new BadRequestException('Page must be positive and limit must be between 1 and 100');
    }

    const [properties, totalCount] = await this.propertyRepo
      .createQueryBuilder('property')
      .leftJoin('property.location', 'location')
      .leftJoin('location.city', 'city')
      .leftJoin('location.province', 'province')
      .leftJoin('location.country', 'country')
      .select([
        'property.id',
        'property.name',
        'property.description',
        'property.type',
        'property.status',
        'property.totalUnits',
        'property.isSold',
        'property.coverImageId',
        'property.coverThumbnailId',
        'property.createdAt',
        'location.id',
        'city.id',
        'city.name',
        'province.id',
        'province.name',
        'country.id',
        'country.name',
        'country.code',
      ])
      .where('country.id = :countryId', { countryId })
      .orderBy('property.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      status: 200,
      page,
      limit,
      totalCount,
      totalPages: Math.ceil(totalCount / limit),
      data: properties.map((property) => ({
        id: property.id,
        name: property.name,
        description: property.description,
        type: property.type,
        status: property.status,
        totalUnits: property.totalUnits,
        isSold: property.isSold,
        location: toPublicLocationSummary(property.location),
        coverImageId: property.coverImageId,
        coverThumbnailId: property.coverThumbnailId,
      })),
    };
  }

  listPublicCountries(lang?: string) {
    return this.locationService.findAllCountries(lang);
  }

  /**
   * Gets a specific property with all its child assets.
   */
  async getProperty(id: string) {
    const property = await this.propertyRepo.findOne({
      where: { id },
      relations: {
        location: { city: true, province: true, country: true },
        lodges: { bedrooms: true, rooms: true, parkings: true, amenities: true },
        bedrooms: true,
        parkings: true,
        amenities: true,
        possessions: true,
        storages: true,
        rooms: true,
      },
      relationLoadStrategy: 'query',
    });

    if (!property) throw new BadRequestException('Property not found');

    return { status: 200, data: property };
  }

  async getMostRecentProperties(userId: string, limit = 5) {
    const properties = await this.propertyRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: limit,
      relations: ['lodges']
    }); 
    return { status: 200, data: properties };
  }

  /**
   * Attach a new location to a property
   */
  async attachLocationToProperty(propertyId: string, locationId: string) {
    // Validate property exists
    const property = await this.propertyRepo.findOne({ where: { id: propertyId } });
    if (!property) {
      throw new BadRequestException('Property not found');
    }

    // Validate location exists using location service
    const location = await this.locationService.getLocation(locationId);
    if (!location) {
      throw new BadRequestException('Location not found');
    }

    // Update property with new location
    property.locationId = locationId;
    const updated = await this.propertyRepo.save(property);

    return { 
      status: 200, 
      message: 'Location attached to property successfully',
      data: updated 
    };
  }
}