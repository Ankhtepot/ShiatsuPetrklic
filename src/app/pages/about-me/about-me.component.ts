import {Component, OnInit} from '@angular/core';
import {Category, ImageSize, ImagesService} from "../../services/images.service";
import {T} from '../../shared/constants/text.tokens';
import {ETextStyle, TextPipe} from "../../pipes/text.pipe";
import {ContentCardComponent} from '../../Components/content-card/content-card.component';
import {QuoteStripComponent} from "../../Components/quote-strip/quote-strip.component";
import {randomizeArray} from '../../shared/utilities/randomize';
import {getTestimonials} from '../../shared/data/testimonials';
import {SeoService} from '../../services/seo.service';
import {EPages} from '../../services/navigation-link.service';
import {PopInDirective} from '../../shared/directives/pop-in.directive';

@Component({
  selector: 'app-about-me',
  templateUrl: './about-me.component.html',
  styleUrls: ['./about-me.component.scss'],
  standalone: true,
    imports: [TextPipe, ContentCardComponent, QuoteStripComponent, PopInDirective]
})
export class AboutMeComponent implements OnInit {
  profileImagePath: string = '';

  constructor(
    private imagesService: ImagesService,
    private seo: SeoService
  ) {
  }

  ngOnInit(): void {
    this.profileImagePath = this.imagesService.getRandomImageUrl(Category.Profile, ImageSize.Full) || '';
    this.seo.setPage({
      page: EPages.AboutMe,
      title: T.about_me_page_title,
      description: T.about_me_page_description,
      image: 'images/og/about-me.jpg'
    });
  }

  get randomizedTestimonials() {
    return randomizeArray(getTestimonials());
  }

  protected readonly Text = Text;
  protected readonly T = T;
  protected readonly ETextStyle = ETextStyle;
}
