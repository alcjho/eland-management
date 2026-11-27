import { Injectable } from '@nestjs/common';
import { Preferences } from './entities/preferences.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Currencies } from './entities/currencies.entity';

@Injectable()
export class AdminService {
    constructor(
        @InjectRepository(Preferences)
        private readonly preferencesRepository: Repository<Preferences>,
        @InjectRepository(Currencies)
        private readonly currenciesRepository: Repository<Currencies>
    ) {}

    // add createPreference method to create a new preference for a user
    async createPreference(preferenceData: any, ownerId: string, userId: string) {
        console.log('Creating preference for userId:', userId, 'with data:', preferenceData);

        const newPreference = this.preferencesRepository.create({
            ...preferenceData,
            ownerId,
            userId
        });

        return await this.preferencesRepository.save(newPreference);
    }

    // add updatePreference method to update an existing preference for a user
    async updatePreference(preferenceData: any, ownerId: string, userId: string) {
        // update preferenceData object with userId
        const updates = {
            ...preferenceData,
            userId
        }
        const result = await this.preferencesRepository.update({ ownerId }, updates);

        if (!result.affected) {
            return null;
        }

        return await this.preferencesRepository.findOne({ where: { ownerId } });
    }

    async getPreferenceByUserId(ownerId: string) {
        console.log('Fetching preference for ownerId:', ownerId);
        return {
            status: 200,
            data: await this.preferencesRepository.findOne({ where: { ownerId } })
        };
    }

    async getCurrencies() {
        // Implement the logic to fetch all currencies,
        console.log('Fetching all currencies');
        const currencies = await this.currenciesRepository.find({
            order: { name: 'ASC' },
        });

        return {
            status: 200,
            message: 'Currencies fetched successfully',
            data: currencies
        };
    }
}
