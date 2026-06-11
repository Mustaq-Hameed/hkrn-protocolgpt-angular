import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { ProjectListPage } from './project-list.page';

describe('ProjectListPage', () => {
  let fixture: ComponentFixture<ProjectListPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectListPage],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(ProjectListPage);
  });

  it('renders project cards in grid view after load', fakeAsync(() => {
    fixture.detectChanges();
    tick(450);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('pgpt-project-card').length).toBe(5);
  }));

  it('switches to list view', fakeAsync(() => {
    fixture.detectChanges();
    tick(450);
    fixture.componentInstance['view'].set('list');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.pgpt-projects__row').length).toBe(5);
  }));

  it('filters via the store and shows an empty state when nothing matches', fakeAsync(() => {
    fixture.detectChanges();
    tick(450);
    fixture.componentInstance['onQuery']('zzzzz-no-match');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('pgpt-empty-state')).not.toBeNull();
  }));
});
