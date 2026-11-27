import type { MigrationInterface, QueryRunner } from 'typeorm';
import { Table, TableColumn, TableUnique } from 'typeorm';

export const currencies = [
  ['AED', 'United Arab Emirates dirham', 'AED'],
  ['AFN', 'Afghan afghani', 'AFN'],
  ['ALL', 'Albanian lek', 'ALL'],
  ['AMD', 'Armenian dram', 'AMD'],
  ['ANG', 'Netherlands Antillean guilder', 'ANG'],
  ['AOA', 'Angolan kwanza', 'AOA'],
  ['ARS', 'Argentine peso', 'ARS'],
  ['AUD', 'Australian dollar', 'AUD'],
  ['AWG', 'Aruban florin', 'AWG'],
  ['AZN', 'Azerbaijani manat', 'AZN'],
  ['BAM', 'Bosnia and Herzegovina convertible mark', 'BAM'],
  ['BBD', 'Barbadian dollar', 'BBD'],
  ['BDT', 'Bangladeshi taka', 'BDT'],
  ['BGN', 'Bulgarian lev', 'BGN'],
  ['BHD', 'Bahraini dinar', 'BHD'],
  ['BIF', 'Burundian franc', 'BIF'],
  ['BMD', 'Bermudian dollar', 'BMD'],
  ['BND', 'Brunei dollar', 'BND'],
  ['BOB', 'Bolivian boliviano', 'BOB'],
  ['BRL', 'Brazilian real', 'BRL'],
  ['BSD', 'Bahamian dollar', 'BSD'],
  ['BTN', 'Bhutanese ngultrum', 'BTN'],
  ['BWP', 'Botswana pula', 'BWP'],
  ['BYN', 'Belarusian ruble', 'BYN'],
  ['BZD', 'Belize dollar', 'BZD'],
  ['CAD', 'Canadian dollar', 'CAD'],
  ['CDF', 'Congolese franc', 'CDF'],
  ['CHF', 'Swiss franc', 'CHF'],
  ['CLP', 'Chilean peso', 'CLP'],
  ['CNY', 'Chinese yuan', 'CNY'],
  ['COP', 'Colombian peso', 'COP'],
  ['CRC', 'Costa Rican colon', 'CRC'],
  ['CUP', 'Cuban peso', 'CUP'],
  ['CVE', 'Cape Verdean escudo', 'CVE'],
  ['CZK', 'Czech koruna', 'CZK'],
  ['DJF', 'Djiboutian franc', 'DJF'],
  ['DKK', 'Danish krone', 'DKK'],
  ['DOP', 'Dominican peso', 'DOP'],
  ['DZD', 'Algerian dinar', 'DZD'],
  ['EGP', 'Egyptian pound', 'EGP'],
  ['ERN', 'Eritrean nakfa', 'ERN'],
  ['ETB', 'Ethiopian birr', 'ETB'],
  ['EUR', 'Euro', 'EUR'],
  ['FJD', 'Fijian dollar', 'FJD'],
  ['FKP', 'Falkland Islands pound', 'FKP'],
  ['GBP', 'Pound sterling', 'GBP'],
  ['GEL', 'Georgian lari', 'GEL'],
  ['GHS', 'Ghanaian cedi', 'GHS'],
  ['GIP', 'Gibraltar pound', 'GIP'],
  ['GMD', 'Gambian dalasi', 'GMD'],
  ['GNF', 'Guinean franc', 'GNF'],
  ['GTQ', 'Guatemalan quetzal', 'GTQ'],
  ['GYD', 'Guyanese dollar', 'GYD'],
  ['HKD', 'Hong Kong dollar', 'HKD'],
  ['HNL', 'Honduran lempira', 'HNL'],
  ['HTG', 'Haitian gourde', 'HTG'],
  ['HUF', 'Hungarian forint', 'HUF'],
  ['IDR', 'Indonesian rupiah', 'IDR'],
  ['ILS', 'Israeli new shekel', 'ILS'],
  ['INR', 'Indian rupee', 'INR'],
  ['IQD', 'Iraqi dinar', 'IQD'],
  ['IRR', 'Iranian rial', 'IRR'],
  ['ISK', 'Icelandic krona', 'ISK'],
  ['JMD', 'Jamaican dollar', 'JMD'],
  ['JOD', 'Jordanian dinar', 'JOD'],
  ['JPY', 'Japanese yen', 'JPY'],
  ['KES', 'Kenyan shilling', 'KES'],
  ['KGS', 'Kyrgyzstani som', 'KGS'],
  ['KHR', 'Cambodian riel', 'KHR'],
  ['KMF', 'Comorian franc', 'KMF'],
  ['KPW', 'North Korean won', 'KPW'],
  ['KRW', 'South Korean won', 'KRW'],
  ['KWD', 'Kuwaiti dinar', 'KWD'],
  ['KYD', 'Cayman Islands dollar', 'KYD'],
  ['KZT', 'Kazakhstani tenge', 'KZT'],
  ['LAK', 'Lao kip', 'LAK'],
  ['LBP', 'Lebanese pound', 'LBP'],
  ['LKR', 'Sri Lankan rupee', 'LKR'],
  ['LRD', 'Liberian dollar', 'LRD'],
  ['LSL', 'Lesotho loti', 'LSL'],
  ['LYD', 'Libyan dinar', 'LYD'],
  ['MAD', 'Moroccan dirham', 'MAD'],
  ['MDL', 'Moldovan leu', 'MDL'],
  ['MGA', 'Malagasy ariary', 'MGA'],
  ['MKD', 'Macedonian denar', 'MKD'],
  ['MMK', 'Myanmar kyat', 'MMK'],
  ['MNT', 'Mongolian togrog', 'MNT'],
  ['MOP', 'Macanese pataca', 'MOP'],
  ['MRU', 'Mauritanian ouguiya', 'MRU'],
  ['MUR', 'Mauritian rupee', 'MUR'],
  ['MVR', 'Maldivian rufiyaa', 'MVR'],
  ['MWK', 'Malawian kwacha', 'MWK'],
  ['MXN', 'Mexican peso', 'MXN'],
  ['MYR', 'Malaysian ringgit', 'MYR'],
  ['MZN', 'Mozambican metical', 'MZN'],
  ['NAD', 'Namibian dollar', 'NAD'],
  ['NGN', 'Nigerian naira', 'NGN'],
  ['NIO', 'Nicaraguan cordoba', 'NIO'],
  ['NOK', 'Norwegian krone', 'NOK'],
  ['NPR', 'Nepalese rupee', 'NPR'],
  ['NZD', 'New Zealand dollar', 'NZD'],
  ['OMR', 'Omani rial', 'OMR'],
  ['PAB', 'Panamanian balboa', 'PAB'],
  ['PEN', 'Peruvian sol', 'PEN'],
  ['PGK', 'Papua New Guinean kina', 'PGK'],
  ['PHP', 'Philippine peso', 'PHP'],
  ['PKR', 'Pakistani rupee', 'PKR'],
  ['PLN', 'Polish zloty', 'PLN'],
  ['PYG', 'Paraguayan guarani', 'PYG'],
  ['QAR', 'Qatari riyal', 'QAR'],
  ['RON', 'Romanian leu', 'RON'],
  ['RSD', 'Serbian dinar', 'RSD'],
  ['RUB', 'Russian ruble', 'RUB'],
  ['RWF', 'Rwandan franc', 'RWF'],
  ['SAR', 'Saudi riyal', 'SAR'],
  ['SBD', 'Solomon Islands dollar', 'SBD'],
  ['SCR', 'Seychellois rupee', 'SCR'],
  ['SDG', 'Sudanese pound', 'SDG'],
  ['SEK', 'Swedish krona', 'SEK'],
  ['SGD', 'Singapore dollar', 'SGD'],
  ['SHP', 'Saint Helena pound', 'SHP'],
  ['SLE', 'Sierra Leonean leone', 'SLE'],
  ['SOS', 'Somali shilling', 'SOS'],
  ['SRD', 'Surinamese dollar', 'SRD'],
  ['SSP', 'South Sudanese pound', 'SSP'],
  ['STN', 'Sao Tome and Principe dobra', 'STN'],
  ['SYP', 'Syrian pound', 'SYP'],
  ['SZL', 'Eswatini lilangeni', 'SZL'],
  ['THB', 'Thai baht', 'THB'],
  ['TJS', 'Tajikistani somoni', 'TJS'],
  ['TMT', 'Turkmenistan manat', 'TMT'],
  ['TND', 'Tunisian dinar', 'TND'],
  ['TOP', 'Tongan paanga', 'TOP'],
  ['TRY', 'Turkish lira', 'TRY'],
  ['TTD', 'Trinidad and Tobago dollar', 'TTD'],
  ['TWD', 'New Taiwan dollar', 'TWD'],
  ['TZS', 'Tanzanian shilling', 'TZS'],
  ['UAH', 'Ukrainian hryvnia', 'UAH'],
  ['UGX', 'Ugandan shilling', 'UGX'],
  ['USD', 'United States dollar', 'USD'],
  ['UYU', 'Uruguayan peso', 'UYU'],
  ['UZS', 'Uzbekistani som', 'UZS'],
  ['VES', 'Venezuelan bolivar', 'VES'],
  ['VND', 'Vietnamese dong', 'VND'],
  ['VUV', 'Vanuatu vatu', 'VUV'],
  ['WST', 'Samoan tala', 'WST'],
  ['XAF', 'Central African CFA franc', 'XAF'],
  ['XCD', 'East Caribbean dollar', 'XCD'],
  ['XOF', 'West African CFA franc', 'XOF'],
  ['XPF', 'CFP franc', 'XPF'],
  ['YER', 'Yemeni rial', 'YER'],
  ['ZAR', 'South African rand', 'ZAR'],
  ['ZMW', 'Zambian kwacha', 'ZMW'],
  ['ZWL', 'Zimbabwean dollar', 'ZWL'],
] as const;

export class SeedWorldCurrencies1710000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');

    if (!(await queryRunner.hasTable('currencies'))) {
      await queryRunner.createTable(
        new Table({
          name: 'currencies',
          columns: [
            {
              name: 'id',
              type: 'uuid',
              isPrimary: true,
              default: 'uuid_generate_v4()',
            },
            new TableColumn({ name: 'name', type: 'varchar', isNullable: true }),
            new TableColumn({ name: 'symbol', type: 'varchar', isNullable: true }),
            new TableColumn({ name: 'code', type: 'varchar', isNullable: true }),
            new TableColumn({ name: 'preview', type: 'varchar', isNullable: true }),
            new TableColumn({
              name: 'createdAt',
              type: 'timestamp without time zone',
              default: 'now()',
            }),
            new TableColumn({
              name: 'updatedAt',
              type: 'timestamp without time zone',
              default: 'now()',
            }),
          ],
          uniques: [new TableUnique({ name: 'UQ_currencies_code', columnNames: ['code'] })],
        }),
      );
    } else {
      const table = await queryRunner.getTable('currencies');

      if (!table?.findColumnByName('preview')) {
        await queryRunner.query(`
          ALTER TABLE "currencies"
          ADD COLUMN "preview" character varying
        `);
      }

      await queryRunner.query(`
        DROP INDEX IF EXISTS "UQ_currencies_code";
        CREATE UNIQUE INDEX "UQ_currencies_code"
        ON "currencies" ("code")
      `);
    }

    await queryRunner.query(
      `INSERT INTO "currencies" ("name", "symbol", "code", "preview")
        VALUES ${currencies.map((_, index) => `($${index * 3 + 2}, $${index * 3 + 3}, $${index * 3 + 1}, CONCAT($${index * 3 + 3}, '1,200.00 (', $${index * 3 + 1}, ')'))`).join(', ')}
       ON CONFLICT ("code") DO NOTHING`,
      currencies.flat(),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    if (!(await queryRunner.hasTable('currencies'))) {
      return;
    }

    await queryRunner.query(
      `DELETE FROM "currencies" WHERE "code" IN (${currencies.map((currency, index) => `$${index + 1}`).join(', ')})`,
      currencies.map(([code]) => code),
    );
  }
}
