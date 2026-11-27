import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { AssetType } from '../types/asset-type.type';

@Injectable()
export class ParseAssetTypePipe implements PipeTransform<string, AssetType> {
  transform(value: string): AssetType {
    const assetType = Object.values(AssetType).find(
      (type) => type.toLowerCase() === value?.toLowerCase(),
    );

    if (!assetType) {
      throw new BadRequestException(`Unsupported asset type: ${value}`);
    }

    return assetType;
  }
}
