import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { SearchPage } from './search.page';

describe('SearchPage', () => {
  let fixture: ComponentFixture<SearchPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SearchPage],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(SearchPage);
  });

  it('shows a prompt before any query', fakeAsync(() => {
    fixture.detectChanges();
    tick(450);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('pgpt-empty-state')).not.toBeNull();
    expect(fixture.componentInstance['results']().length).toBe(0);
  }));

  it('returns matches for a query', fakeAsync(() => {
    fixture.detectChanges();
    tick(450);
    fixture.componentInstance['query'].set('parkinson');
    fixture.detectChanges();
    expect(fixture.componentInstance['results']().length).toBe(1);
    expect(fixture.nativeElement.querySelectorAll('.pgpt-search-page__result').length).toBe(1);
  }));
});
