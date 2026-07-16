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
}
