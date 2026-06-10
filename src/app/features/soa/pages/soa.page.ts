import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { SoaService } from '../services/soa.service';
import { NotificationService } from '@core/services/notification.service';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { SoaGridComponent } from '../components/soa-grid/soa-grid.component';
import { SoaFootnotePanelComponent } from '../components/soa-footnote-panel/soa-footnote-panel.component';
import { VisitBurdenSummaryComponent } from '../components/visit-burden-summary/visit-burden-summary.component';
import { SoaAiSuggestComponent } from '../components/soa-ai-suggest/soa-ai-suggest.component';

@Component({
  selector: 'pgpt-soa-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PageHeaderComponent,
    SoaGridComponent,
    SoaFootnotePanelComponent,
    VisitBurdenSummaryComponent,
    SoaAiSuggestComponent,
  ],
  templateUrl: './soa.page.html',
  styleUrl: './soa.page.scss',
})
export class SoaPage implements OnInit {
  private readonly soa = inject(SoaService);
  private readonly notify = inject(NotificationService);

  protected readonly footnotes = this.soa.footnotes;
  protected readonly burden = this.soa.burden;
  protected readonly total = this.soa.totalAssessments;

  ngOnInit(): void {
    if (!this.soa.loaded()) {
      this.soa.load();
    }
  }

  protected onSuggest(): void {
    this.notify.info('Generating schedule', 'AI is proposing assessments from comparable trials…');
  }
}
