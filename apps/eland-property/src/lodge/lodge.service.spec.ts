import { LodgeService } from './lodge.service';
import { LodgeAssetType } from '../types/lodge-asset.type';
import { Parking } from '../entities/parking.entity';
import { Bedroom } from '../entities/bedroom.entity';
import { Amenity } from '../entities/amenity.entity';

describe('LodgeService lodge assets', () => {
  let service: LodgeService;
  let lodgeRepo: any;
  let possessionRepo: any;
  let assetRepo: any;
  let manager: any;
  let logger: any;

  const lodge = {
    id: 'lodge-id',
    propertyId: 'property-id',
    ownerId: 'owner-id',
  };

  beforeEach(() => {
    assetRepo = {
      find: jest.fn(),
      save: jest.fn(async (assets) => assets),
    };
    manager = {
      getRepository: jest.fn().mockReturnValue(assetRepo),
    };
    lodgeRepo = {
      manager,
      findOne: jest.fn().mockResolvedValue(lodge),
      findOneBy: jest.fn().mockResolvedValue(lodge),
    };
    possessionRepo = {
      find: jest.fn(),
      save: jest.fn(async (asset) => asset),
      create: jest.fn((data) => data),
    };
    logger = { error: jest.fn() };

    service = new LodgeService(
      {} as any,
      lodgeRepo,
      {} as any,
      possessionRepo,
      {} as any,
      logger,
    );
  });

  it('assigns a parking to a lodge', async () => {
    assetRepo.find.mockResolvedValue([{
      id: 'parking-id',
      propertyId: lodge.propertyId,
      ownerId: lodge.ownerId,
      isMainAsset: true,
    }]);

    const result = await service.assignLodgeAssets(lodge.id, LodgeAssetType.PARKING, ['parking-id']);

    expect(manager.getRepository).toHaveBeenCalledWith(Parking);
    expect(assetRepo.save).toHaveBeenCalledWith([
      expect.objectContaining({
        lodge,
        isMainAsset: true,
      }),
    ]);
    expect(result.status).toBe(200);
  });

  it('keeps an amenity attached to a lodge as a main asset', async () => {
    assetRepo.find.mockResolvedValue([{
      id: 'amenity-id',
      propertyId: lodge.propertyId,
      ownerId: lodge.ownerId,
      isMainAsset: true,
    }]);

    const result = await service.assignLodgeAssets(lodge.id, LodgeAssetType.AMENITY, ['amenity-id']);

    expect(manager.getRepository).toHaveBeenCalledWith(Amenity);
    expect(assetRepo.save).toHaveBeenCalledWith([
      expect.objectContaining({
        lodge,
        isMainAsset: true,
      }),
    ]);
    expect(result.status).toBe(200);
  });

  it('marks a bedroom embedded in a lodge as not a main asset', async () => {
    assetRepo.find.mockResolvedValue([{
      id: 'bedroom-id',
      propertyId: lodge.propertyId,
      ownerId: lodge.ownerId,
      isMainAsset: true,
    }]);

    const result = await service.assignLodgeAssets(lodge.id, LodgeAssetType.BEDROOM, ['bedroom-id']);

    expect(manager.getRepository).toHaveBeenCalledWith(Bedroom);
    expect(assetRepo.save).toHaveBeenCalledWith([
      expect.objectContaining({
        lodge,
        isMainAsset: false,
      }),
    ]);
    expect(result.status).toBe(200);
  });

  it('rejects an asset from another property', async () => {
    assetRepo.find.mockResolvedValue([{
      id: 'parking-id',
      propertyId: 'another-property',
      ownerId: lodge.ownerId,
    }]);

    await expect(
      service.assignLodgeAssets(lodge.id, LodgeAssetType.PARKING, ['parking-id']),
    ).rejects.toThrow('does not belong to this property');
    expect(assetRepo.save).not.toHaveBeenCalled();
  });

  it('removes a parking from a lodge', async () => {
    assetRepo.find.mockResolvedValue([{
      id: 'parking-id',
      propertyId: lodge.propertyId,
      ownerId: lodge.ownerId,
      lodge,
      isMainAsset: true,
    }]);

    const result = await service.removeLodgeAssets(lodge.id, LodgeAssetType.PARKING, ['parking-id']);

    expect(assetRepo.save).toHaveBeenCalledWith([
      expect.objectContaining({
        lodge: null,
        isMainAsset: true,
      }),
    ]);
    expect(result.status).toBe(200);
  });

  it('restores a removed bedroom as a main asset', async () => {
    assetRepo.find.mockResolvedValue([{
      id: 'bedroom-id',
      propertyId: lodge.propertyId,
      ownerId: lodge.ownerId,
      lodge,
      isMainAsset: false,
    }]);

    const result = await service.removeLodgeAssets(lodge.id, LodgeAssetType.BEDROOM, ['bedroom-id']);

    expect(assetRepo.save).toHaveBeenCalledWith([
      expect.objectContaining({
        lodge: null,
        isMainAsset: true,
      }),
    ]);
    expect(result.status).toBe(200);
  });

  it('sets both possession relation fields when adding a possession', async () => {
    const result = await service.addLodgePossession(
      { id: 'user-id', ownerId: lodge.ownerId },
      { name: 'Chair', assetId: lodge.id },
    );

    expect(possessionRepo.create).toHaveBeenCalledWith(expect.objectContaining({
      lodgeId: lodge.id,
      assetId: lodge.id,
      propertyId: lodge.propertyId,
      isAssigned: true,
      isMainAsset: true,
    }));
    expect(result.status).toBe(201);
  });
});
