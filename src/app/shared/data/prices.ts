import {EPages} from '../constants/pages';
import {ELanguage} from '../../services/language.service';

/**
 * ONE PLACE FOR ALL PRICES AND SALES.
 *
 * - Change a price: edit `amount` in PRICES. Tables, FAQ and descriptions pick it up automatically.
 * - Plan a sale: add an entry to SALES. It switches itself on at `from` and off at `until`,
 *   discounts matching prices and shows the announcement banner on top of every page.
 *
 * In translation texts, prices are referenced by placeholders (see PriceService.interpolate):
 *   {price:shiatsu-single}               current price (discounted while a sale runs)
 *   {regularPrice:shiatsu-single}        price without any sale (use in SEO descriptions)
 *   {sessionPrice:shiatsu-package-4}     current price of one session in a package
 *   {regularSessionPrice:...}            the same without sale
 */

export enum EPrice {
  ShiatsuSingle = 'shiatsu-single',
  ShiatsuPackage2 = 'shiatsu-package-2',
  ShiatsuPackage4 = 'shiatsu-package-4',
  ShibariIntro = 'shibari-intro',
  Shibari90 = 'shibari-90',
}

export enum EService {
  Shiatsu = 'shiatsu',
  Shibari = 'shibari',
}

export enum EPriceKind {
  /** One treatment / session paid on its own */
  Single = 'single',
  /** Prepaid bundle of several sessions */
  Package = 'package',
}

export interface PriceDefinition {
  service: EService;
  kind: EPriceKind;
  /** Total price in CZK */
  amount: number;
  /** Number of sessions the amount covers (packages) */
  sessions?: number;
}

export const PRICES: Record<EPrice, PriceDefinition> = {
  [EPrice.ShiatsuSingle]: {service: EService.Shiatsu, kind: EPriceKind.Single, amount: 1200},
  [EPrice.ShiatsuPackage2]: {service: EService.Shiatsu, kind: EPriceKind.Package, amount: 2200, sessions: 2},
  [EPrice.ShiatsuPackage4]: {service: EService.Shiatsu, kind: EPriceKind.Package, amount: 4000, sessions: 4},
  [EPrice.ShibariIntro]: {service: EService.Shibari, kind: EPriceKind.Single, amount: 1500},
  [EPrice.Shibari90]: {service: EService.Shibari, kind: EPriceKind.Single, amount: 2500},
};

export type LocalizedText = Record<ELanguage, string>;

export interface SaleLink {
  label: LocalizedText;
  page: EPages;
  anchor?: string;
}

export interface Sale {
  id: string;
  /** Sale starts at this moment (local time) */
  from: Date;
  /** Sale ends at this moment (local time, exclusive) – e.g. midnight of the day after the last sale day */
  until: Date;
  /** May be fractional to hit a round price; sale prices are rounded to 50 Kč, the badge to a whole percent */
  percentOff: number;
  /** Which prices are discounted; every listed filter must match, omitted filter = any */
  appliesTo: {
    kinds?: EPriceKind[];
    services?: EService[];
    prices?: EPrice[];
  };
  // Banner content
  eyebrow: LocalizedText;
  title: LocalizedText;
  text: LocalizedText;
  links: SaleLink[];
}

export const SALES: Sale[] = [
  {
    id: 'december-2026',
    from: new Date('2026-12-01T00:00:00'),
    until: new Date('2027-01-01T00:00:00'),
    percentOff: 100 / 6, // Shiatsu 1 200 → 1 000 Kč, the rest proportionally
    appliesTo: {kinds: [EPriceKind.Single]},
    eyebrow: {
      [ELanguage.Cs]: 'Prosincová nabídka',
      [ELanguage.En]: 'December offer',
    },
    title: {
      [ELanguage.Cs]: 'Sleva na jednotlivá ošetření',
      [ELanguage.En]: 'Discount on single sessions',
    },
    text: {
      [ELanguage.Cs]: 'Po celý prosinec jsou všechna jednotlivá ošetření – Shiatsu i prožitkové vázání – za zvýhodněnou cenu. Darujte sobě nebo svým blízkým chvíli péče.',
      [ELanguage.En]: 'Throughout December every single session – Shiatsu and guided shibari alike – comes at a reduced price. Give yourself or someone close a moment of care.',
    },
    links: [
      {label: {[ELanguage.Cs]: 'Shiatsu', [ELanguage.En]: 'Shiatsu'}, page: EPages.Home, anchor: 'pricing'},
      {label: {[ELanguage.Cs]: 'Prožitkové vázání', [ELanguage.En]: 'Guided Shibari'}, page: EPages.Services, anchor: 'guided-shibari'},
    ],
  },
];
