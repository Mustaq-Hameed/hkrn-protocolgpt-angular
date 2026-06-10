import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ApprovalStep } from '../../collaboration.model';
import { ApprovalChainDisplayComponent } from './approval-chain-display.component';

const STEPS: ApprovalStep[] = [
  { id: 's1', role: 'Writer', approver: 'A', status: 'approved' },
  { id: 's2', role: 'Reg', approver: 'B', status: 'current' },
  { id: 's3', role: 'PI', approver: 'C', status: 'pending' },
];

describe('ApprovalChainDisplayComponent', () => {
  let fixture: ComponentFixture<ApprovalChainDisplayComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApprovalChainDisplayComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(ApprovalChainDisplayComponent);
    fixture.componentRef.setInput('steps', STEPS);
    fixture.detectChanges();
  });

  it('renders all steps and an approve button on the current step', () => {
    expect(fixture.nativeElement.querySelectorAll('.pgpt-chain__step').length).toBe(3);
    expect(fixture.nativeElement.querySelectorAll('.pgpt-btn').length).toBe(1);
  });

  it('emits approve with the step id', () => {
    let id = '';
    fixture.componentInstance.approve.subscribe((v) => (id = v));
    fixture.nativeElement.querySelector('.pgpt-btn').click();
    expect(id).toBe('s2');
  });
});
