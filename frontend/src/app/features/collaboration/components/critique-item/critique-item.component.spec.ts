import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Critique } from '../../collaboration.model';
import { CritiqueItemComponent } from './critique-item.component';

const CRITIQUE: Critique = {
  id: 'cq-1',
  author: 'Reza Khan',
  severity: 'major',
  message: 'Specify the estimand.',
  resolved: false,
  createdAt: new Date().toISOString(),
};

describe('CritiqueItemComponent', () => {
  let fixture: ComponentFixture<CritiqueItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CritiqueItemComponent] }).compileComponents();
    fixture = TestBed.createComponent(CritiqueItemComponent);
    fixture.componentRef.setInput('critique', CRITIQUE);
    fixture.detectChanges();
  });

  it('shows severity, author and message', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.pgpt-critique__severity--major')).not.toBeNull();
    expect(el.querySelector('.pgpt-critique__message')?.textContent).toContain('estimand');
  });

  it('emits resolve with the critique id', () => {
    let id = '';
    fixture.componentInstance.resolve.subscribe((v) => (id = v));
    fixture.nativeElement.querySelector('.pgpt-critique__resolve').click();
    expect(id).toBe('cq-1');
  });
});
