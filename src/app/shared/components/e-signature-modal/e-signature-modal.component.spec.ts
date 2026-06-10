import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ESignatureModalComponent, SignaturePayload } from './e-signature-modal.component';

describe('ESignatureModalComponent', () => {
  let fixture: ComponentFixture<ESignatureModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ESignatureModalComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(ESignatureModalComponent);
  });

  it('is hidden until open', () => {
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.pgpt-esig')).toBeNull();
  });

  it('does not sign without a valid password', () => {
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();
    let payload: SignaturePayload | undefined;
    fixture.componentInstance.sign.subscribe((p) => (payload = p));
    fixture.nativeElement.querySelector('button[type="submit"]').click();
    expect(payload).toBeUndefined();
  });

  it('emits the signature payload and closes on valid submit', () => {
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();
    let payload: SignaturePayload | undefined;
    fixture.componentInstance.sign.subscribe((p) => (payload = p));
    fixture.componentInstance['form'].setValue({ meaning: 'Approval', password: 'supersecret' });
    fixture.nativeElement.querySelector('button[type="submit"]').click();
    expect(payload).toEqual({ password: 'supersecret', meaning: 'Approval' });
    expect(fixture.componentInstance.open()).toBe(false);
  });
});
