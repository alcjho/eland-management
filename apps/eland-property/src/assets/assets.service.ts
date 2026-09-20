import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Assets } from '@eland-property/entities/assets.entity';
import { resolveAssetAddress } from '@eland-property/interfaces/asset-address-resolver';

@Injectable()
export class AssetsService {
    constructor(@InjectRepository(Assets) private readonly assetsRepository: Repository<Assets>) {}

    async getUserAssets(userId: string, page = 1, limit = 20) {
        const [data, total] = await this.assetsRepository.findAndCount({
            where: { userId },
            order: { createdAt: 'DESC' },
            take: limit,
            skip: (page - 1) * limit
        });

        const populatedData = data.map((asset) => ({
            ...asset, 
            fullAddress: resolveAssetAddress(asset) // Passes perfectly because asset implements the interface
        }));

        return {
            code: 200,
            page,
            limit,
            totalCount: total,
            data: populatedData
        }
    }

    // get asset count for each asset type of a user
  async getAssetCounts(userId: string) {
    // use union query to get counts for each asset type
    const countsQuery = `
      SELECT 'property' AS "assetType", COUNT(*)::int AS "count"
      FROM "properties"
      WHERE "userId" = $1
      UNION ALL
      SELECT 'lodge' AS "assetType", COUNT(*)::int AS "count"
      FROM "lodges"
      WHERE "userId" = $2
      UNION ALL
      SELECT 'bedroom' AS "assetType", COUNT(*)::int AS "count"
      FROM "bedrooms"
      WHERE "userId" = $3
      UNION ALL
      SELECT 'parking' AS "assetType", COUNT(*)::int AS "count"
      FROM "parkings"
      WHERE "userId" = $4
      UNION ALL
      SELECT 'amenity' AS "assetType", COUNT(*)::int AS "count"
      FROM "amenities"
      WHERE "userId" = $5
      UNION ALL
      SELECT 'storage' AS "assetType", COUNT(*)::int AS "count"
      FROM "storage_units"
      WHERE "userId" = $6;
    `;
    
    const counts = await this.assetsRepository.query(countsQuery, [userId, userId, userId, userId, userId, userId]);

    return { status: 200, data: counts };
  }
}
