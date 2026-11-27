import { toPublicLocationSummary } from './public-pagination';
import { Location } from '../apps/eland-location/entities/location.entity';

describe('toPublicLocationSummary', () => {
  const location = {
    buildingName: 'Central Tower',
    streetNo: '123',
    streetName: 'Main Street',
    aptNo: '4',
    suiteNo: null,
    lotNo: null,
    unitNo: null,
    pobox: null,
    zipcode: 'A1A 1A1',
    city: { name: { en: 'Ottawa', fr: 'Ottawa' } },
    province: { name: { en: 'Ontario', fr: 'Ontario' } },
    country: {
      name: { en: 'Canada', fr: 'Canada' },
      code: 'CA',
    },
  } as unknown as Location;

  it('omits street-level details for public requests', () => {
    expect(toPublicLocationSummary(location)).toEqual({
      city: 'Ottawa',
      province: 'Ontario',
      country: { name: 'Canada', code: 'CA' },
    });
  });

});
