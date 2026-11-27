import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { Lodge } from '@eland-property/entities/lodge.entity';
import { Property } from '@eland-property/entities/property.entity';
import { Room } from '@eland-property/entities/room.entity';

const logger = new Logger();

@Injectable()
export class RoomService {
  constructor(
    @InjectRepository(Room) private readonly roomRepo: Repository<Room>,
    @InjectRepository(Property) private readonly propertyRepo: Repository<Property>,
    @InjectRepository(Lodge) private readonly lodgeRepo: Repository<Lodge>,
  ) {}

  async addNewRoom(context: any, roomData: any) {
    const { id: userId, ownerId } = context ?? {};
    const { propertyId, lodgeId, id, property: _property, lodge: _lodge, isMainAsset, ...rest } = roomData ?? {};

    if (!propertyId) {
      throw new BadRequestException('Property ID is required');
    }

    const property = await this.propertyRepo.findOne({ where: { id: propertyId } });
    if (!property) {
      throw new BadRequestException(`Property with ID ${propertyId} not found`);
    }

    if (lodgeId) {
      const lodge = await this.lodgeRepo.findOne({ where: { id: lodgeId, propertyId } });
      if (!lodge) {
        throw new BadRequestException(`Lodge with ID ${lodgeId} not found in this property`);
      }
    }

    const room = this.roomRepo.create({
      ...rest,
      propertyId,
      lodgeId: lodgeId ?? null,
      userId,
      ownerId,
      isAssigned: !!lodgeId,
      isMainAsset: isMainAsset ?? false,
    });

    const savedRoom = await this.roomRepo.save(room);
    return { status: 201, message: 'Room added successfully', data: savedRoom };
  }

  async updateRoom(context: any, roomId: string, roomData: Partial<Room>) {
    if (!roomId) {
      throw new BadRequestException('Room ID is required');
    }

    const room = await this.roomRepo.findOne({
      where: { id: roomId, ownerId: context?.ownerId },
    });
    if (!room) {
      throw new BadRequestException(`Room with ID ${roomId} not found`);
    }

    const { id, property, lodge, propertyId, ownerId, userId, isAssigned, ...updates } = roomData as any;
    const nextLodgeId = updates.lodgeId !== undefined ? updates.lodgeId : room.lodgeId;
    const savedRoom = await this.roomRepo.save({
      ...room,
      ...updates,
      lodgeId: nextLodgeId ?? null,
      isAssigned: !!nextLodgeId,
    });
    return { status: 200, message: 'Room updated successfully', data: savedRoom };
  }

  async removeRoom(context: any, roomId: string) {
    const room = await this.roomRepo.findOne({
      where: { id: roomId, ownerId: context?.ownerId },
    });
    if (!room) {
      throw new BadRequestException('Room not found');
    }

    await this.roomRepo.delete(roomId);
    return { status: 200, message: 'Room removed successfully' };
  }

  async findPropertyRooms(context: any, propertyId: string, showHiddenAssets = false) {
    if (!propertyId) {
      throw new BadRequestException('Property ID is required');
    }

    const where: FindOptionsWhere<Room> = {
      propertyId,
      ownerId: context?.ownerId,
    };
    if (!showHiddenAssets) {
      where.isMainAsset = true;
    }

    const rooms = await this.roomRepo.find({ where, order: { createdAt: 'DESC' } });
    return { status: 200, data: rooms };
  }

  async findRoom(roomId: string) {
    const room = await this.roomRepo.findOne({
      where: { id: roomId },
      relations: ['property', 'lodge'],
    });
    if (!room) {
      logger.error(`Room with ID ${roomId} not found`);
      throw new BadRequestException(`Room with ID ${roomId} not found`);
    }
    return { status: 200, data: room };
  }
}
