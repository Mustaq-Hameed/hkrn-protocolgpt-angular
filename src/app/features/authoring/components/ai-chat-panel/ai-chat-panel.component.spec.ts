import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { AuthoringStore } from '../../stores/authoring.store';
import { ProtocolAiStore } from '../../stores/protocol-ai.store';
import { AiChatPanelComponent } from './ai-chat-panel.component';

describe('AiChatPanelComponent', () => {
  let fixture: ComponentFixture<AiChatPanelComponent>;
  let aiStore: InstanceType<typeof ProtocolAiStore>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AiChatPanelComponent],
      providers: [provideHttpClient()],
    }).compileComponents();
    TestBed.inject(AuthoringStore).setActive('s1');
    aiStore = TestBed.inject(ProtocolAiStore);
    aiStore.scopeTo('1.1.1'); // Disease Overview
    fixture = TestBed.createComponent(AiChatPanelComponent);
    fixture.detectChanges();
  });

  it('shows the active subsection and quick prompts', () => {
    expect(fixture.nativeElement.querySelector('.pgpt-chatp__context').textContent).toContain('1.1.1');
    expect(fixture.nativeElement.querySelectorAll('.pgpt-chat__quick-chip').length).toBe(8);
  });

  it('sends a subsection-scoped message', () => {
    const input: HTMLInputElement = fixture.nativeElement.querySelector('.pgpt-chatp__input');
    input.value = 'Expand epidemiology';
    input.dispatchEvent(new Event('input'));
    fixture.nativeElement.querySelector('.pgpt-chatp__send').click();
    fixture.detectChanges();
    const msgs = fixture.nativeElement.querySelectorAll('.pgpt-chat__msg');
    expect(msgs.length).toBe(2);
    expect(msgs[1].textContent).toContain('Disease Overview');
  });

  it('has no close control — the chat is permanent', () => {
    expect(fixture.nativeElement.querySelector('.pgpt-chatp__close')).toBeNull();
  });
});
