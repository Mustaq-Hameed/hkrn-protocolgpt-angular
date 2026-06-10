import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchBarComponent } from './search-bar.component';

describe('SearchBarComponent', () => {
  let fixture: ComponentFixture<SearchBarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [SearchBarComponent] }).compileComponents();
    fixture = TestBed.createComponent(SearchBarComponent);
    fixture.detectChanges();
  });

  it('updates the value model on input', () => {
    const input: HTMLInputElement = fixture.nativeElement.querySelector('.pgpt-search__input');
    input.value = 'olaparib';
    input.dispatchEvent(new Event('input'));
    expect(fixture.componentInstance.value()).toBe('olaparib');
  });

  it('clears the value', () => {
    fixture.componentRef.setInput('value', 'something');
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.pgpt-search__clear').click();
    expect(fixture.componentInstance.value()).toBe('');
  });
});
