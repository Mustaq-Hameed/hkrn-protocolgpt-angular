import { Component } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { AutosaveDirective } from './autosave.directive';

@Component({
  imports: [AutosaveDirective],
  template: `<textarea appAutosave [appAutosaveDelay]="500" (autosave)="onSave()"></textarea>`,
})
class HostComponent {
  saves = 0;
  onSave(): void {
    this.saves += 1;
  }
}

describe('AutosaveDirective', () => {
  let fixture: ComponentFixture<HostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HostComponent] }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
  });

  it('emits autosave once after the debounce window', fakeAsync(() => {
    const ta: HTMLTextAreaElement = fixture.nativeElement.querySelector('textarea');
    ta.dispatchEvent(new Event('input'));
    ta.dispatchEvent(new Event('input'));
    expect(fixture.componentInstance.saves).toBe(0);
    tick(500);
    expect(fixture.componentInstance.saves).toBe(1);
  }));
});
