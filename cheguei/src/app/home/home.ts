import {Component, OnInit, signal} from '@angular/core';
import {BaseDirective} from '../../base.directive';
import {MATERIAL_MODULES} from '../../shared/imports/modules';
import {moduleByKey} from '../../shared/modules';
import {BaseService} from '../../shared/baseService';
import {URLS} from '../../URLS';

export interface TodaySummary {
  date: string;
  employees: number;
  present: number;
  absent: number;
  pending_checkout: number;
  beats: number;
  working_day: boolean;
}

@Component({
  selector: 'app-home',
  imports: [
    ...MATERIAL_MODULES
  ],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home extends BaseDirective implements OnInit {
  public summary = signal<TodaySummary | null>(null);
  private recordApi = new BaseService<TodaySummary>(URLS.JOURNEY_RECORD);

  constructor() {
    super();
  }

  public override ngOnInit(): void {
    super.ngOnInit();
    this.recordApi.getHttp({id: 'today_summary'}).subscribe(r => this.summary.set((r as TodaySummary) ?? null));
  }

  public getDescription(module: string): string {
    return this.moduleDescriptions[module]
  }

  public getDisplayName(module: string): string {
    return this.moduleDisplayNames[module]
  }

  public goToModule(module: string): void {
    const url = `/module/${moduleByKey(module)?.slug}`
    this.actualModule.set(module);
    this.storage.set('actualModule', module);
    this.navigateTo(url)
  }
}
