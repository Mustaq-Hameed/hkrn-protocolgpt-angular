import { ComponentFixture, TestBed } from '@angular/core/testing';
import { VersionEntry } from '@shared/types/version.model';
import { VersionHistoryPanelComponent } from './version-history-panel.component';

const VERSIONS: VersionEntry[] = [
  { id: 'v3', label: 'v1.2', author: 'Mara Vos', createdAt: new Date().toISOString(), current: true },
  { id: 'v2', label: 'v1.1', author: 'Reza Khan', createdAt: new Date().toISOString(), current: false },
];

describe('VersionHistoryPanelComponent', () => {
  let fixture: ComponentFixture<VersionHistoryPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VersionHistoryPanelComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(VersionHistoryPanelComponent);
    fixture.componentRef.setInput('versions', VERSIONS);
    fixture.detectChanges();
  });

  it('marks the current version and offers restore on others', () => {
    expect(fixture.nativeElement.querySelector('.pgpt-vhistory__current-tag')).not.toBeNull();
    expect(fixture.nativeElement.querySelectorAll('.pgpt-vhistory__restore').length).toBe(1);
  });

  it('emits restore for a past version', () => {
    let restored: VersionEntry | undefined;
    fixture.componentInstance.restore.subscribe((v) => (restored = v));
    fixture.nativeElement.querySelector('.pgpt-vhistory__restore').click();
    expect(restored?.id).toBe('v2');
  });
});
