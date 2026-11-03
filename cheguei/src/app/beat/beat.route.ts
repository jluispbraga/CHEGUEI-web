import {Routes} from '@angular/router';
import {Journey} from './journey/journey';
import {JourneyRecord} from './journey-record/journey-record';
import {JourneyItem} from './journey/journey-item/journey-item';
import {JourneyRecordItem} from './journey-record/journey-record-item/journey-record-item';
import {Holidays} from './holiday/holidays';
import {HolidayItem} from './holiday/holiday-item/holiday-item';

export const ROUTES: Routes = [
  {path: "journey", component: Journey},
  {path: "journey/:action", component: JourneyItem},
  {path: "journey-record", component: JourneyRecord},
  {path: "journey-record/:action", component: JourneyRecordItem},
  {path: "holiday", component: Holidays},
  {path: "holiday/:action", component: HolidayItem},
]
