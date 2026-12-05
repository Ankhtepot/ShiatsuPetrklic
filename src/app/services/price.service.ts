import {afterNextRender, computed, inject, Injectable, makeStateKey, PLATFORM_ID, signal, TransferState} from '@angular/core';
import {isPlatformServer} from '@angular/common';
import {ELanguage, LanguageService} from './language.service';
import {EPrice, PRICES, Sale, SALES} from '../shared/data/prices';

export interface ResolvedPrice {
  regular: number;
  current: number;
  sessions: number;
  sale?: Sale;
}

/** Price prepared for a pricing table cell */
export interface PriceCell {
  current: string;
  /** Present only while discounted – shown struck through */
  regular?: string;
  badge?: string;
}

const RENDER_TIME_KEY = makeStateKey<number>('price-render-time');
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Resolves prices from shared/data/prices.ts, applying whichever sale is running.
 *
 * Pages are prerendered at build time, so "now" starts as the build time (handed over via TransferState) to let
 * hydration match the prerendered HTML, then switches to the visitor's real time right after the first render.
 */
@Injectable({providedIn: 'root'})
export class PriceService {
  private readonly language = inject(LanguageService);
  private readonly now = signal(this.initialTime());

  readonly activeSales = computed(() => {
    const now = this.now();
    return SALES.filter(sale => sale.from.getTime() <= now && now < sale.until.getTime());
  });

  constructor() {
    afterNextRender(() => this.now.set(Date.now()));
  }

  get(id: EPrice): ResolvedPrice {
    const definition = PRICES[id];
    const sale = this.activeSales()
      .filter(s => this.saleApplies(s, id))
      .sort((a, b) => b.percentOff - a.percentOff)[0];

    return {
      regular: definition.amount,
      current: sale ? roundTo50(definition.amount * (1 - sale.percentOff / 100)) : definition.amount,
      sessions: definition.sessions ?? 1,
      sale
    };
  }

  /**
   * Table cell for a price; `template` may contain {total} and {perSession}, e.g. "{total} ({perSession}/1 ošetření)"
   */
  cell(id: EPrice, template = '{total}'): PriceCell {
    const price = this.get(id);
    const fill = (amount: number) => template
      .replace('{total}', this.format(amount))
      .replace('{perSession}', this.format(Math.round(amount / price.sessions)));

    if (!price.sale) {
      return {current: fill(price.regular)};
    }

    return {current: fill(price.current), regular: fill(price.regular), badge: `−${Math.round(price.sale.percentOff)} %`};
  }

  /**
   * Replaces price placeholders in a text, see shared/data/prices.ts.
   * While a sale runs, {price:} and {sessionPrice:} are rendered through `saleTemplate`
   * ({current}, {regular}, {until}), so the text says it is a sale price and shows the regular one too.
   */
  interpolate(text: string, saleTemplate = '{current}'): string {
    if (!text.includes('{')) {
      return text;
    }

    return text.replace(/\{(price|regularPrice|sessionPrice|regularSessionPrice):([\w-]+)}/g, (match, type: string, id: string) => {
      if (!(id in PRICES)) {
        return match;
      }

      const price = this.get(id as EPrice);
      const perSession = type.endsWith('essionPrice');
      const amount = (value: number) => this.format(perSession ? Math.round(value / price.sessions) : value);

      if (type.startsWith('regular') || !price.sale) {
        return amount(price.regular);
      }

      return saleTemplate
        .replace('{current}', amount(price.current))
        .replace('{regular}', amount(price.regular))
        .replace('{until}', this.formatLastDay(price.sale));
    });
  }

  format(amount: number): string {
    return this.language.language() === ELanguage.En
      ? `${amount.toLocaleString('en-GB')} CZK`
      : `${amount.toLocaleString('cs-CZ')} Kč`;
  }

  /** Whole days left until the sale ends, counting today (1 = last day) */
  daysLeft(sale: Sale): number {
    return Math.max(1, Math.ceil((sale.until.getTime() - this.now()) / DAY_MS));
  }

  /** Last day of the sale (`until` is exclusive), e.g. "31. 12." / "31 Dec" */
  private formatLastDay(sale: Sale): string {
    const lastDay = new Date(sale.until.getTime() - 1);
    return this.language.language() === ELanguage.En
      ? lastDay.toLocaleDateString('en-GB', {day: 'numeric', month: 'short'})
      : lastDay.toLocaleDateString('cs-CZ', {day: 'numeric', month: 'numeric'});
  }

  private saleApplies(sale: Sale, id: EPrice): boolean {
    const definition = PRICES[id];
    const {kinds, services, prices} = sale.appliesTo;
    return (!kinds || kinds.includes(definition.kind))
      && (!services || services.includes(definition.service))
      && (!prices || prices.includes(id));
  }

  private initialTime(): number {
    const transferState = inject(TransferState);
    if (isPlatformServer(inject(PLATFORM_ID))) {
      const now = Date.now();
      transferState.set(RENDER_TIME_KEY, now);
      return now;
    }

    return transferState.get(RENDER_TIME_KEY, Date.now());
  }
}

function roundTo50(amount: number): number {
  return Math.round(amount / 50) * 50;
}
