import type { MigrationInterface, QueryRunner } from 'typeorm';

const countries = [
  ['AF', 'Afghanistan', 'Afghanistan'], ['AL', 'Albania', 'Albanie'], ['DZ', 'Algeria', 'Algerie'], ['AD', 'Andorra', 'Andorre'],
  ['AO', 'Angola', 'Angola'], ['AG', 'Antigua and Barbuda', 'Antigua-et-Barbuda'], ['AR', 'Argentina', 'Argentine'], ['AM', 'Armenia', 'Armenie'],
  ['AU', 'Australia', 'Australie'], ['AT', 'Austria', 'Autriche'], ['AZ', 'Azerbaijan', 'Azerbaidjan'], ['BS', 'Bahamas', 'Bahamas'],
  ['BH', 'Bahrain', 'Bahrein'], ['BD', 'Bangladesh', 'Bangladesh'], ['BB', 'Barbados', 'Barbade'], ['BY', 'Belarus', 'Bielorussie'],
  ['BE', 'Belgium', 'Belgique'], ['BZ', 'Belize', 'Belize'], ['BJ', 'Benin', 'Benin'], ['BT', 'Bhutan', 'Bhoutan'],
  ['BO', 'Bolivia', 'Bolivie'], ['BA', 'Bosnia and Herzegovina', 'Bosnie-Herzegovine'], ['BW', 'Botswana', 'Botswana'], ['BR', 'Brazil', 'Bresil'],
  ['BN', 'Brunei', 'Brunei'], ['BG', 'Bulgaria', 'Bulgarie'], ['BF', 'Burkina Faso', 'Burkina Faso'], ['BI', 'Burundi', 'Burundi'],
  ['CV', 'Cabo Verde', 'Cap-Vert'], ['KH', 'Cambodia', 'Cambodge'], ['CM', 'Cameroon', 'Cameroun'], ['CA', 'Canada', 'Canada'],
  ['CF', 'Central African Republic', 'Republique centrafricaine'], ['TD', 'Chad', 'Tchad'], ['CL', 'Chile', 'Chili'], ['CN', 'China', 'Chine'],
  ['CO', 'Colombia', 'Colombie'], ['KM', 'Comoros', 'Comores'], ['CG', 'Congo', 'Congo'], ['CD', 'Democratic Republic of the Congo', 'Republique democratique du Congo'],
  ['CR', 'Costa Rica', 'Costa Rica'], ['CI', 'Cote d’Ivoire', 'Cote d’Ivoire'], ['HR', 'Croatia', 'Croatie'], ['CU', 'Cuba', 'Cuba'],
  ['CY', 'Cyprus', 'Chypre'], ['CZ', 'Czechia', 'Tchequie'], ['DK', 'Denmark', 'Danemark'], ['DJ', 'Djibouti', 'Djibouti'],
  ['DM', 'Dominica', 'Dominique'], ['DO', 'Dominican Republic', 'Republique dominicaine'], ['EC', 'Ecuador', 'Equateur'], ['EG', 'Egypt', 'Egypte'],
  ['SV', 'El Salvador', 'Salvador'], ['GQ', 'Equatorial Guinea', 'Guinee equatoriale'], ['ER', 'Eritrea', 'Erythree'], ['EE', 'Estonia', 'Estonie'],
  ['SZ', 'Eswatini', 'Eswatini'], ['ET', 'Ethiopia', 'Ethiopie'], ['FJ', 'Fiji', 'Fidji'], ['FI', 'Finland', 'Finlande'],
  ['FR', 'France', 'France'], ['GA', 'Gabon', 'Gabon'], ['GM', 'Gambia', 'Gambie'], ['GE', 'Georgia', 'Georgie'],
  ['DE', 'Germany', 'Allemagne'], ['GH', 'Ghana', 'Ghana'], ['GR', 'Greece', 'Grece'], ['GD', 'Grenada', 'Grenade'],
  ['GT', 'Guatemala', 'Guatemala'], ['GN', 'Guinea', 'Guinee'], ['GW', 'Guinea-Bissau', 'Guinee-Bissau'], ['GY', 'Guyana', 'Guyana'],
  ['HT', 'Haiti', 'Haiti'], ['HN', 'Honduras', 'Honduras'], ['HU', 'Hungary', 'Hongrie'], ['IS', 'Iceland', 'Islande'],
  ['IN', 'India', 'Inde'], ['ID', 'Indonesia', 'Indonesie'], ['IR', 'Iran', 'Iran'], ['IQ', 'Iraq', 'Irak'],
  ['IE', 'Ireland', 'Irlande'], ['IL', 'Israel', 'Israel'], ['IT', 'Italy', 'Italie'], ['JM', 'Jamaica', 'Jamaique'],
  ['JP', 'Japan', 'Japon'], ['JO', 'Jordan', 'Jordanie'], ['KZ', 'Kazakhstan', 'Kazakhstan'], ['KE', 'Kenya', 'Kenya'],
  ['KI', 'Kiribati', 'Kiribati'], ['KP', 'North Korea', 'Coree du Nord'], ['KR', 'South Korea', 'Coree du Sud'], ['KW', 'Kuwait', 'Koweit'],
  ['KG', 'Kyrgyzstan', 'Kirghizistan'], ['LA', 'Laos', 'Laos'], ['LV', 'Latvia', 'Lettonie'], ['LB', 'Lebanon', 'Liban'],
  ['LS', 'Lesotho', 'Lesotho'], ['LR', 'Liberia', 'Liberia'], ['LY', 'Libya', 'Libye'], ['LI', 'Liechtenstein', 'Liechtenstein'],
  ['LT', 'Lithuania', 'Lituanie'], ['LU', 'Luxembourg', 'Luxembourg'], ['MG', 'Madagascar', 'Madagascar'], ['MW', 'Malawi', 'Malawi'],
  ['MY', 'Malaysia', 'Malaisie'], ['MV', 'Maldives', 'Maldives'], ['ML', 'Mali', 'Mali'], ['MT', 'Malta', 'Malte'],
  ['MH', 'Marshall Islands', 'Iles Marshall'], ['MR', 'Mauritania', 'Mauritanie'], ['MU', 'Mauritius', 'Maurice'], ['MX', 'Mexico', 'Mexique'],
  ['FM', 'Micronesia', 'Micronesie'], ['MD', 'Moldova', 'Moldavie'], ['MC', 'Monaco', 'Monaco'], ['MN', 'Mongolia', 'Mongolie'],
  ['ME', 'Montenegro', 'Montenegro'], ['MA', 'Morocco', 'Maroc'], ['MZ', 'Mozambique', 'Mozambique'], ['MM', 'Myanmar', 'Myanmar'],
  ['NA', 'Namibia', 'Namibie'], ['NR', 'Nauru', 'Nauru'], ['NP', 'Nepal', 'Nepal'], ['NL', 'Netherlands', 'Pays-Bas'],
  ['NZ', 'New Zealand', 'Nouvelle-Zelande'], ['NI', 'Nicaragua', 'Nicaragua'], ['NE', 'Niger', 'Niger'], ['NG', 'Nigeria', 'Nigeria'],
  ['MK', 'North Macedonia', 'Macedoine du Nord'], ['NO', 'Norway', 'Norvege'], ['OM', 'Oman', 'Oman'], ['PK', 'Pakistan', 'Pakistan'],
  ['PW', 'Palau', 'Palaos'], ['PA', 'Panama', 'Panama'], ['PG', 'Papua New Guinea', 'Papouasie-Nouvelle-Guinee'], ['PY', 'Paraguay', 'Paraguay'],
  ['PE', 'Peru', 'Perou'], ['PH', 'Philippines', 'Philippines'], ['PL', 'Poland', 'Pologne'], ['PT', 'Portugal', 'Portugal'],
  ['QA', 'Qatar', 'Qatar'], ['RO', 'Romania', 'Roumanie'], ['RU', 'Russia', 'Russie'], ['RW', 'Rwanda', 'Rwanda'],
  ['KN', 'Saint Kitts and Nevis', 'Saint-Christophe-et-Nieves'], ['LC', 'Saint Lucia', 'Sainte-Lucie'], ['VC', 'Saint Vincent and the Grenadines', 'Saint-Vincent-et-les-Grenadines'], ['WS', 'Samoa', 'Samoa'],
  ['SM', 'San Marino', 'Saint-Marin'], ['ST', 'Sao Tome and Principe', 'Sao Tome-et-Principe'], ['SA', 'Saudi Arabia', 'Arabie saoudite'], ['SN', 'Senegal', 'Senegal'],
  ['RS', 'Serbia', 'Serbie'], ['SC', 'Seychelles', 'Seychelles'], ['SL', 'Sierra Leone', 'Sierra Leone'], ['SG', 'Singapore', 'Singapour'],
  ['SK', 'Slovakia', 'Slovaquie'], ['SI', 'Slovenia', 'Slovenie'], ['SB', 'Solomon Islands', 'Iles Salomon'], ['SO', 'Somalia', 'Somalie'],
  ['ZA', 'South Africa', 'Afrique du Sud'], ['SS', 'South Sudan', 'Soudan du Sud'], ['ES', 'Spain', 'Espagne'], ['LK', 'Sri Lanka', 'Sri Lanka'],
  ['SD', 'Sudan', 'Soudan'], ['SR', 'Suriname', 'Suriname'], ['SE', 'Sweden', 'Suede'], ['CH', 'Switzerland', 'Suisse'],
  ['SY', 'Syria', 'Syrie'], ['TJ', 'Tajikistan', 'Tadjikistan'], ['TZ', 'Tanzania', 'Tanzanie'], ['TH', 'Thailand', 'Thailande'],
  ['TL', 'Timor-Leste', 'Timor-Leste'], ['TG', 'Togo', 'Togo'], ['TO', 'Tonga', 'Tonga'], ['TT', 'Trinidad and Tobago', 'Trinite-et-Tobago'],
  ['TN', 'Tunisia', 'Tunisie'], ['TR', 'Turkiye', 'Turquie'], ['TM', 'Turkmenistan', 'Turkmenistan'], ['TV', 'Tuvalu', 'Tuvalu'],
  ['UG', 'Uganda', 'Ouganda'], ['UA', 'Ukraine', 'Ukraine'], ['AE', 'United Arab Emirates', 'Emirats arabes unis'], ['GB', 'United Kingdom', 'Royaume-Uni'],
  ['US', 'United States', 'Etats-Unis'], ['UY', 'Uruguay', 'Uruguay'], ['UZ', 'Uzbekistan', 'Ouzbekistan'], ['VU', 'Vanuatu', 'Vanuatu'],
  ['VA', 'Vatican City', 'Vatican'], ['VE', 'Venezuela', 'Venezuela'], ['VN', 'Vietnam', 'Vietnam'], ['YE', 'Yemen', 'Yemen'],
  ['ZM', 'Zambia', 'Zambie'], ['ZW', 'Zimbabwe', 'Zimbabwe'], ['PS', 'Palestine', 'Palestine'], ['TW', 'Taiwan', 'Taiwan'], ['XK', 'Kosovo', 'Kosovo'],
] as const;

export class SeedWorldCountries1720000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX IF EXISTS "UQ_countries_code";
      CREATE UNIQUE INDEX "UQ_countries_code"
      ON "countries" ("code")
    `);

    await queryRunner.query(
      `INSERT INTO "countries" ("name", "code")
       VALUES ${countries.map((_, index) => `($${index * 2 + 1}::jsonb, $${index * 2 + 2})`).join(', ')}
       ON CONFLICT ("code") DO NOTHING`,
      countries.flatMap(([code, en, fr]) => [JSON.stringify({ en, fr }), code]),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DELETE FROM "countries" WHERE "code" IN (${countries.map((_, index) => `$${index + 1}`).join(', ')})`,
      countries.map(([code]) => code),
    );
  }
}
