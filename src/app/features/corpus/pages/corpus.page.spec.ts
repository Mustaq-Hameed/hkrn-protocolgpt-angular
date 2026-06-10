import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CorpusPage } from './corpus.page';

describe('CorpusPage', () => {
  let fixture: ComponentFixture<CorpusPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CorpusPage],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(CorpusPage);
    fixture.detectChanges();
  });

  it('lists corpus sources with status', () => {
    expect(fixture.nativeElement.querySelectorAll('.pgpt-corpus__table tbody tr').length).toBe(5);
    expect(fixture.nativeElement.querySelector('.pgpt-corpus__status--ingesting')).not.toBeNull();
  });

  it('sums total documents', () => {
    expect(fixture.componentInstance['totalDocuments']()).toBeGreaterThan(90000);
  });
});
