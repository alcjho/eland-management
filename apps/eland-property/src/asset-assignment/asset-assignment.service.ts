import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, FindOptionsWhere, In, IsNull } from 'typeorm';
import {
  ChildAssetDefinition,
  ParentAssetDefinition,
  ParentAssetKey,
  getChildAssetDefinition,
  getParentAssetDefinition,
} from '../types/asset-relationship.type';

@Injectable()
export class AssetAssignmentService {
  constructor(private readonly dataSource: DataSource) {}

  async getAsset(
    context: any,
    assetType: string,
    assetId: string,
    propertyId?: string,
  ) {
    const { parent } = await this.findParent(context, assetType, assetId, propertyId);
    return { status: 200, data: parent };
  }

  async getChildren(
    context: any,
    assetType: string,
    assetId: string,
    childType: string,
    propertyId?: string,
  ) {
    const { parent } = await this.findParent(context, assetType, assetId, propertyId);
    const child = this.findChild(assetType, childType);
    const baseWhere: any = {
      propertyId: parent.propertyId,
      ownerId: parent.ownerId,
    };
    const where = child.legacyParentColumns?.length
      ? [
          { ...baseWhere, [child.parentIdColumn]: assetId },
          ...child.legacyParentColumns.map(column => ({ ...baseWhere, [column]: assetId })),
        ]
      : { ...baseWhere, [child.parentIdColumn]: assetId };

    const assets = await this.getRepository(child.entity).find({
      where: where as FindOptionsWhere<any>,
      order: { createdAt: 'DESC' },
    });

    return { status: 200, data: assets };
  }

  async getAvailableChildren(
    context: any,
    assetType: string,
    assetId: string,
    childType: string,
    propertyId?: string,
  ) {
    const { parent } = await this.findParent(context, assetType, assetId, propertyId);
    const child = this.findChild(assetType, childType);
    const where: any = {
      propertyId: parent.propertyId,
      ownerId: parent.ownerId,
      isAssigned: false,
      [child.parentIdColumn]: IsNull(),
    };

    [...child.otherParentColumns, ...(child.legacyParentColumns ?? [])].forEach(column => {
      where[column] = IsNull();
    });

    const assets = await this.getRepository(child.entity).find({
      where,
      order: { createdAt: 'DESC' },
    });

    return { status: 200, data: assets };
  }

  async assignChildren(
    context: any,
    assetType: string,
    assetId: string,
    childType: string,
    assetIds: string[],
    propertyId?: string,
  ) {
    const { parent } = await this.findParent(context, assetType, assetId, propertyId);
    const child = this.findChild(assetType, childType);
    const ids = this.validateAssetIds(assetIds);
    const repository = this.getRepository(child.entity);
    const assets = await repository.find({
      where: {
        id: In(ids),
        propertyId: parent.propertyId,
        ownerId: parent.ownerId,
      } as FindOptionsWhere<any>,
      relations: [child.relation],
    });
    const assetsById = new Map(assets.map(asset => [String(asset.id), asset]));
    const missingIds = ids.filter(id => !assetsById.has(id));
    if (missingIds.length) {
      throw new BadRequestException(`${child.label} assets not found: ${missingIds.join(', ')}`);
    }

    const selected = ids.map(id => assetsById.get(id));
    for (const asset of selected) {
      this.assertCanAssign(asset, parent, child, assetId);
      asset[child.relation] = parent;
      asset[child.parentIdColumn] = assetId;
      child.otherParentColumns.forEach(column => { asset[column] = null; });
      (child.legacyParentColumns ?? []).forEach(column => { asset[column] = assetId; });
      asset.isAssigned = true;
      if (child.embeddedMainAsset) {
        asset.isMainAsset = false;
      }
    }

    const saved = await repository.save(selected);
    return {
      status: 200,
      message: `${child.label} assets assigned successfully`,
      data: saved,
    };
  }

  async removeChildren(
    context: any,
    assetType: string,
    assetId: string,
    childType: string,
    assetIds: string[],
    propertyId?: string,
  ) {
    const { parent } = await this.findParent(context, assetType, assetId, propertyId);
    const child = this.findChild(assetType, childType);
    const ids = this.validateAssetIds(assetIds);
    const repository = this.getRepository(child.entity);
    const baseWhere: any = {
      id: In(ids),
      propertyId: parent.propertyId,
      ownerId: parent.ownerId,
    };
    const where = child.legacyParentColumns?.length
      ? [
          { ...baseWhere, [child.parentIdColumn]: assetId },
          ...child.legacyParentColumns.map(column => ({ ...baseWhere, [column]: assetId })),
        ]
      : { ...baseWhere, [child.parentIdColumn]: assetId };
    const assets = await repository.find({
      where: where as FindOptionsWhere<any>,
      relations: [child.relation],
    });
    const assetsById = new Map(assets.map(asset => [String(asset.id), asset]));
    const missingIds = ids.filter(id => !assetsById.has(id));
    if (missingIds.length) {
      throw new BadRequestException(`${child.label} assets are not assigned to this ${parent.label}: ${missingIds.join(', ')}`);
    }

    const selected = ids.map(id => assetsById.get(id));
    for (const asset of selected) {
      asset[child.relation] = null;
      asset[child.parentIdColumn] = null;
      (child.legacyParentColumns ?? []).forEach(column => { asset[column] = null; });
      asset.isAssigned = false;
      if (child.embeddedMainAsset) {
        asset.isMainAsset = true;
      }
    }

    const saved = await repository.save(selected);
    return {
      status: 200,
      message: `${child.label} assets removed successfully`,
      data: saved,
    };
  }

  private async findParent(
    context: any,
    assetType: string,
    assetId: string,
    propertyId?: string,
  ): Promise<{ key: ParentAssetKey; definition: ParentAssetDefinition; parent: any }> {
    if (!assetId) {
      throw new BadRequestException('Asset ID is required');
    }

    let parentDefinition;
    let key: ParentAssetKey;
    try {
      const resolved = getParentAssetDefinition(assetType);
      parentDefinition = resolved.definition;
      key = resolved.key;
    } catch (error) {
      throw new BadRequestException((error as Error).message);
    }

    const where: any = { id: assetId };
    if (context?.ownerId) {
      where.ownerId = context.ownerId;
    }

    const parent = await this.getRepository(parentDefinition.entity).findOne({ where });
    if (!parent) {
      throw new NotFoundException(`${parentDefinition.label} not found`);
    }
    if (propertyId && String(parent.propertyId) !== String(propertyId)) {
      throw new BadRequestException(`${parentDefinition.label} does not belong to this property`);
    }

    return { key, definition: parentDefinition, parent };
  }

  private findChild(parentType: string, childType: string): ChildAssetDefinition {
    try {
      return getChildAssetDefinition(parentType, childType);
    } catch (error) {
      throw new BadRequestException((error as Error).message);
    }
  }

  private assertCanAssign(asset: any, parent: any, child: ChildAssetDefinition, parentId: string): void {
    if (String(asset.propertyId) !== String(parent.propertyId)) {
      throw new BadRequestException(`${child.label} does not belong to this property`);
    }
    if (String(asset.ownerId) !== String(parent.ownerId)) {
      throw new BadRequestException(`${child.label} does not belong to this owner`);
    }

    const currentParentId = asset[child.parentIdColumn]
      ?? asset[child.relation]?.id
      ?? (child.legacyParentColumns ?? []).map(column => asset[column]).find(Boolean);
    if (currentParentId && String(currentParentId) !== String(parentId)) {
      throw new BadRequestException(`${child.label} ${asset.id} is already assigned to another asset`);
    }

    const conflictingParent = child.otherParentColumns.find(column => !!asset[column]);
    if (conflictingParent) {
      throw new BadRequestException(`${child.label} ${asset.id} is already assigned to another asset`);
    }
  }

  private validateAssetIds(assetIds: string[]): string[] {
    if (!Array.isArray(assetIds) || !assetIds.length) {
      throw new BadRequestException('At least one asset ID is required');
    }

    const ids = [...new Set(assetIds.map(id => String(id).trim()).filter(Boolean))];
    if (!ids.length) {
      throw new BadRequestException('At least one asset ID is required');
    }
    return ids;
  }

  private getRepository(entity: new (...args: any[]) => any) {
    return this.dataSource.getRepository(entity as any);
  }
}
