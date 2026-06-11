import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChatMessage } from '../../models/subsection-context.model';
import { ProtocolChatComponent } from './protocol-chat.component';

describe('ProtocolChatComponent', () => {
  let fixture: ComponentFixture<ProtocolChatComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProtocolChatComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(ProtocolChatComponent);
  });

  it('renders quick prompts and emits one on click', () => {
    fixture.componentRef.setInput('quickPrompts', ['Expand Content', 'Make More Concise']);
    fixture.detectChanges();
    const chips = fixture.nativeElement.querySelectorAll('.pgpt-chat__quick-chip');
    expect(chips.length).toBe(2);
    let emitted = '';
    fixture.componentInstance.quickPrompt.subscribe((p) => (emitted = p));
    chips[0].click();
    expect(emitted).toBe('Expand Content');
  });

  it('renders the conversation thread', () => {
    const messages: ChatMessage[] = [
      { role: 'user', text: 'Make this adaptive' },
      { role: 'assistant', text: 'Scoped reply' },
    ];
    fixture.componentRef.setInput('messages', messages);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.pgpt-chat__msg').length).toBe(2);
    expect(fixture.nativeElement.querySelector('.pgpt-chat__msg--user').textContent).toContain(
      'Make this adaptive',
    );
  });
});
