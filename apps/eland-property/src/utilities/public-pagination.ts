import { BadRequestException } from '@nestjs/common';
import type { ObjectLiteral, Repository, SelectQueryBuilder } from 'typeorm';
import type { Property } from '../entities/property.entity';
import type { Location } from '../apps/eland-location/entities/location.entity';

export function validatePublicPagination(page: number, limit: number): void {
  if (page < 1 || limit < 1 || limit > 100) {
    throw new BadRequestException('Page must be positive and limit must be between 1 and 100');
  }
}

interface PublicAsset extends ObjectLiteral {
  propertyId: string;
  createdAt: Date;
  property: Property;
}

interface FindPublicAssetsOptions {
  countryId: string;
  page: number;
  limit: number;
  propertyId?: string;
  countryRelationPaths?: string[];
}

export async function findPublicAssetPage<T extends PublicAsset, TResult>(
  repository: Repository<T>,
  alias: string,
  options: FindPublicAssetsOptions,
  toPublicAsset: (asset: T) => TResult,
) {
  const { countryId, page, limit } = options;
  const countryRelationPaths = options.countryRelationPaths ?? ['property.location.country'];
  validatePublicPagination(page, limit);

  const query = repository.createQueryBuilder(alias);
  const joinRelation = createRelationJoiner(query, alias);
  selectPublicPropertySummary(query, alias, joinRelation);
  applyPublicAssetFilters(query, alias, options, countryRelationPaths, joinRelation);
  query
    .orderBy(`${alias}.createdAt`, 'DESC')
    .skip((page - 1) * limit)
    .take(limit);

  const countQuery = repository.createQueryBuilder(alias);
  const countJoinRelation = createRelationJoiner(countQuery, alias);
  applyPublicAssetFilters(countQuery, alias, options, countryRelationPaths, countJoinRelation);

  const [assets, totalCount] = await Promise.all([
    query.getMany(),
    countQuery.getCount(),
  ]);
  return createPublicPage(assets.map((asset) => ({
    ...toPublicAsset(asset),
    property: toPublicPropertySummary(asset.property),
  })), totalCount, page, limit);
}

export function selectPublicPropertySummary<T extends ObjectLiteral>(
  query: SelectQueryBuilder<T>,
  rootAlias: string,
  joinRelation: (path: string) => string = createRelationJoiner(query, rootAlias),
): void {
  const propertyAlias = joinRelation('property');
  const locationAlias = joinRelation('property.location');
  const cityAlias = joinRelation('property.location.city');
  const provinceAlias = joinRelation('property.location.province');
  const countryAlias = joinRelation('property.location.country');

  query.addSelect([
    `${propertyAlias}.id`,
    `${propertyAlias}.name`,
    `${locationAlias}.id`,
    `${cityAlias}.id`,
    `${cityAlias}.name`,
    `${provinceAlias}.id`,
    `${provinceAlias}.name`,
    `${countryAlias}.id`,
    `${countryAlias}.name`,
    `${countryAlias}.code`,
  ]);
}

function createRelationJoiner<T extends ObjectLiteral>(
  query: SelectQueryBuilder<T>,
  rootAlias: string,
) {
  const aliasesByPath = new Map<string, string>();
  let nextAlias = 0;

  return (path: string): string => {
    let parentAlias = rootAlias;
    let currentPath = '';

    for (const relation of path.split('.')) {
      currentPath = currentPath ? `${currentPath}.${relation}` : relation;
      let relationAlias = aliasesByPath.get(currentPath);

      if (!relationAlias) {
        relationAlias = `publicRelation${nextAlias++}`;
        query.leftJoin(`${parentAlias}.${relation}`, relationAlias);
        aliasesByPath.set(currentPath, relationAlias);
      }

      parentAlias = relationAlias;
    }

    return parentAlias;
  };
}

function applyPublicAssetFilters<T extends ObjectLiteral>(
  query: SelectQueryBuilder<T>,
  alias: string,
  options: FindPublicAssetsOptions,
  countryRelationPaths: string[],
  joinRelation: (path: string) => string,
): void {
  const countryConditions = countryRelationPaths.map(
    (path) => `${joinRelation(path)}.id = :countryId`,
  );

  query.where(`(${countryConditions.join(' OR ')})`, { countryId: options.countryId });

  if (options.propertyId) {
    query.andWhere(`${alias}.propertyId = :propertyId`, { propertyId: options.propertyId });
  }
}

export function toPublicPropertySummary(property?: Property | null) {
  if (!property) {
    return null;
  }

  return {
    id: property.id,
    name: property.name,
    location: toPublicLocationSummary(property.location),
  };
}

export function toPublicLocationSummary(location?: Location | null) {
  const localizedName = (name?: { en?: string; fr?: string } | null) => name?.en ?? name?.fr ?? null;
  const country = location?.country;

  return {
    city: localizedName(location?.city?.name),
    province: localizedName(location?.province?.name),
    country: country ? {
      name: localizedName(country.name),
      code: country.code,
    } : null,
  };
}

export function createPublicPage<T>(data: T[], totalCount: number, page: number, limit: number) {
  return {
    status: 200,
    page,
    limit,
    totalCount,
    totalPages: Math.ceil(totalCount / limit),
    data,
  };
}