import { Injectable } from '@angular/core';
import { T } from '../shared/constants/text.tokens';
import { LanguageService } from './language.service';
import { PriceService } from './price.service';

@Injectable({
  providedIn: 'root'
})
export class TextService {
  constructor(private langService: LanguageService, private prices: PriceService) {}

  public get(textEnum: T): string {
    // Texts may reference prices, e.g. {price:shiatsu-single} – see shared/data/prices.ts
    return this.prices.interpolate(this.langService.getText(textEnum), this.langService.getText(T.sale_price_inline));
  }
}
