import type { MigrationInterface, QueryRunner } from 'typeorm';

const symbols: Record<string, string> = {
  AED: 'د.إ', AFN: '؋', ALL: 'Lek', AMD: '֏', AOA: 'Kz', ARS: '$', AUD: '$',
  AZN: '₼', BAM: 'KM', BBD: '$', BDT: '৳', BGN: 'лв', BHD: '.د.ب', BIF: 'FBu',
  BOB: 'Bs.', BRL: 'R$', BSD: '$', BWP: 'P', BYN: 'Br', BZD: 'BZ$', CAD: '$',
  CDF: 'FC', CHF: 'CHF', CLP: '$', CNY: '¥', COP: '$', CRC: '₡', CUP: '$',
  CZK: 'Kč', DKK: 'kr', DOP: 'RD$', DZD: 'دج', EGP: '£', ERN: 'Nfk', ETB: 'Br',
  EUR: '€', FJD: '$', GBP: '£', GEL: '₾', GHS: '₵', GIP: '£', GMD: 'D',
  GNF: 'FG', GTQ: 'Q', GYD: '$', HKD: '$', HNL: 'L', HTG: 'G', HUF: 'Ft',
  IDR: 'Rp', ILS: '₪', INR: '₹', IQD: 'ع.د', IRR: '﷼', ISK: 'kr', JMD: 'J$',
  JOD: 'د.ا', JPY: '¥', KES: 'KSh', KGS: 'с', KHR: '៛', KMF: 'CF', KRW: '₩',
  KWD: 'د.ك', KYD: '$', KZT: '₸', LAK: '₭', LBP: 'ل.ل', LKR: 'Rs', LRD: '$',
  LSL: 'L', LYD: 'ل.د', MAD: 'د.م.', MDL: 'L', MGA: 'Ar', MKD: 'ден', MMK: 'K',
  MNT: '₮', MOP: 'MOP$', MRU: 'UM', MUR: '₨', MVR: 'Rf', MWK: 'MK', MXN: '$',
  MYR: 'RM', MZN: 'MT', NAD: '$', NGN: '₦', NIO: 'C$', NOK: 'kr', NPR: '₨',
  NZD: '$', OMR: 'ر.ع.', PAB: 'B/.', PEN: 'S/', PGK: 'K', PHP: '₱', PKR: '₨',
  PLN: 'zł', PYG: '₲', QAR: 'ر.ق', RON: 'lei', RSD: 'дин', RUB: '₽', RWF: 'RF',
  SAR: 'ر.س', SBD: '$', SCR: '₨', SDG: 'ج.س.', SEK: 'kr', SGD: '$', SLE: 'Le',
  SOS: 'Sh', SRD: '$', SSP: '£', STN: 'Db', SYP: '£', SZL: 'L', THB: '฿',
  TJS: 'SM', TMT: 'm', TND: 'د.ت', TOP: 'T$', TRY: '₺', TTD: 'TT$', TWD: 'NT$',
  TZS: 'Sh', UAH: '₴', UGX: 'USh', USD: '$', UYU: '$U', UZS: 'лв', VES: 'Bs.S',
  VND: '₫', VUV: 'VT', WST: 'T', XAF: 'FCFA', XCD: '$', XOF: 'CFA', XPF: '₣',
  YER: '﷼', ZAR: 'R', ZMW: 'ZK', ZWL: '$',
};

export class SetCurrencySymbols1750000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    for (const [code, symbol] of Object.entries(symbols)) {
      await queryRunner.query(
        'UPDATE "currencies" SET "symbol" = $1 WHERE "code" = $2',
        [symbol, code],
      );
    }

    await queryRunner.query(`
      UPDATE "currencies"
      SET "preview" = CONCAT(COALESCE("symbol", ''), '1,200.00 (', COALESCE("code", ''), ')')
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE "currencies"
      SET "symbol" = "code",
          "preview" = CONCAT(COALESCE("symbol", ''), '1,200.00 (', COALESCE("code", ''), ')')
    `);
  }
}
