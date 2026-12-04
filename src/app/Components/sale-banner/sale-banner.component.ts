import {ApplicationRef, Component, computed, inject} from '@angular/core';
import {NavigationCancel, NavigationEnd, NavigationError, NavigationSkipped, Router, RouterLink} from '@angular/router';
import {filter, take} from 'rxjs/operators';
import {TextPipe} from '../../pipes/text.pipe';
import {T} from '../../shared/constants/text.tokens';
import {Sale} from '../../shared/data/prices';
import {ELanguage, LanguageService} from '../../services/language.service';
import {NavigationLinkService} from '../../services/navigation-link.service';
import {PriceService} from '../../services/price.service';
import {TextService} from '../../services/text.service';

/**
 * Announces running sales (shared/data/prices.ts → SALES) on top of every page. Renders nothing when no sale runs.
 */
@Component({
  selector: 'app-sale-banner',
  standalone: true,
  imports: [RouterLink, TextPipe],
  templateUrl: './sale-banner.component.html',
  styleUrls: ['./sale-banner.component.scss'],
  // .is-active also tells the first page card it no longer needs the full header clearance (styles.scss)
  host: {'[class.is-active]': 'banners().length > 0'}
})
export class SaleBannerComponent {
  protected readonly T = T;

  private readonly prices = inject(PriceService);
  private readonly language = inject(LanguageService);
  private readonly navigation = inject(NavigationLinkService);
  private readonly text = inject(TextService);
  private readonly router = inject(Router);
  private readonly appRef = inject(ApplicationRef);

  readonly banners = computed(() => {
    const lang = this.language.language();

    return this.prices.activeSales().map(sale => ({
      id: sale.id,
      percentOff: Math.round(sale.percentOff),
      eyebrow: sale.eyebrow[lang],
      title: sale.title[lang],
      text: sale.text[lang],
      dateRange: this.formatRange(sale, lang),
      countdown: this.countdown(sale),
      links: sale.links.map(link => ({
        label: link.label[lang],
        path: this.navigation.getPageLink(link.page),
        fragment: link.anchor
      }))
    }));
  });

  /**
   * RouterLink does the navigation; router anchor scrolling isn't enabled app-wide, so once it finishes
   * scroll to the section ourselves – also when that page is already open (e.g. Shiatsu pricing while on Home).
   */
  protected scrollAfterNavigation(event: MouseEvent, fragment?: string): void {
    // New tab / window: RouterLink doesn't navigate here
    if (!fragment || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }

    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd || e instanceof NavigationSkipped
        || e instanceof NavigationCancel || e instanceof NavigationError),
      take(1)
    ).subscribe(async e => {
      if (!(e instanceof NavigationEnd || e instanceof NavigationSkipped)) {
        return;
      }

      // Wait until the target page is rendered; the section's scroll-margin-top keeps it clear of the fixed header
      await this.appRef.whenStable();
      document.getElementById(fragment)?.scrollIntoView({behavior: 'smooth', block: 'start'});
    });
  }

  private formatRange(sale: Sale, lang: ELanguage): string {
    const lastDay = new Date(sale.until.getTime() - 1);
    return new Intl.DateTimeFormat(lang === ELanguage.En ? 'en-GB' : 'cs-CZ', {day: 'numeric', month: 'long'})
      .formatRange(sale.from, lastDay);
  }

  private countdown(sale: Sale): string {
    const days = this.prices.daysLeft(sale);
    if (days === 1) {
      return this.text.get(T.sale_last_day);
    }

    const token = days <= 4 ? T.sale_days_left_2_4 : T.sale_days_left_5;
    return this.text.get(token).replace('{days}', String(days));
  }
}
