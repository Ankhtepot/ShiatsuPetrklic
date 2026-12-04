import {Component, Input} from '@angular/core';
import {EventCardComponent} from '../event-card/event-card.component';
import {TextPipe} from '../../pipes/text.pipe';
import {T} from '../../shared/constants/text.tokens';
import {EventData} from '../../shared/models/event-data';
import {getUpcomingEvents} from '../../shared/data/events';

/**
 * Soft-card block listing upcoming events. Renders nothing (and takes no space) when none are planned.
 */
@Component({
  selector: 'app-upcoming-events',
  standalone: true,
  imports: [EventCardComponent, TextPipe],
  templateUrl: './upcoming-events.component.html',
  styleUrls: ['./upcoming-events.component.scss'],
  // Upcoming split depends on the visit date, not the build date – render fresh instead of hydrating
  host: {ngSkipHydration: 'true', '[class.is-empty]': '!events.length'}
})
export class UpcomingEventsComponent {
  protected readonly T = T;

  @Input() anchorId = 'upcoming-events';

  readonly events: EventData[] = getUpcomingEvents();
}
