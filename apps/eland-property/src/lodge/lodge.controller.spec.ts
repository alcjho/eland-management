import { Test, TestingModule } from '@nestjs/testing';
import { LodgeController } from './lodge.controller';
import { LodgeService } from './lodge.service';
import { JwtAuthGuard } from '@eland-property/guards/jwt.guard';
import { AbilitiesGuard } from '@eland-property/guards/abilities.guard';

describe('LodgeController', () => {
  let controller: LodgeController;
  let lodgeService: { findOne: jest.Mock };

  beforeEach(async () => {
    lodgeService = { findOne: jest.fn() };
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LodgeController],
      providers: [{ provide: LodgeService, useValue: lodgeService }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(AbilitiesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<LodgeController>(LodgeController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('gets a lodge and its children by ID', async () => {
    const lodge = {
      id: 'lodge-id',
      bedrooms: [],
      rooms: [],
      parkings: [],
      amenities: [],
    };
    lodgeService.findOne.mockResolvedValue(lodge);

    await expect(controller.getLodge('lodge-id')).resolves.toBe(lodge);
    expect(lodgeService.findOne).toHaveBeenCalledWith('lodge-id');
  });
});
