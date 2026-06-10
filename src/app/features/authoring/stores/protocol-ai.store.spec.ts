import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { ProtocolAiStore } from './protocol-ai.store';
import { AuthoringStore } from './authoring.store';

describe('ProtocolAiStore (chat)', () => {
  let store: InstanceType<typeof ProtocolAiStore>;
  let authoring: InstanceType<typeof AuthoringStore>;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient()] });
    authoring = TestBed.inject(AuthoringStore);
    store = TestBed.inject(ProtocolAiStore);
    authoring.setActive('s1');
  });

  it('falls back to the active section first subsection when unscoped', () => {
    expect(store.scopedSubsectionId()).toBe('1.1.1');
    expect(store.chatContext()?.subsectionTitle).toBe('Disease Overview');
  });

  it('scopes to a subsection and keeps messages per subsection', () => {
    store.scopeTo('1.1.1');
    store.sendMessage('Expand epidemiology');
    expect(store.chatMessages().length).toBe(2);
    store.scopeTo('1.1.2');
    expect(store.chatMessages().length).toBe(0);
  });

  it('scopes to the active section via the floating button', () => {
    authoring.setActive('s2');
    store.scopeToActiveSection();
    expect(store.scopedSubsectionId()).toBe('2.1.1');
  });
});
