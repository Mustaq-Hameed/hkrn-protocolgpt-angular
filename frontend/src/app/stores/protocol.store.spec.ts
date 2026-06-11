import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { ProtocolStore } from './protocol.store';

describe('ProtocolStore', () => {
  let store: InstanceType<typeof ProtocolStore>;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), ProtocolStore] });
    store = TestBed.inject(ProtocolStore);
  });

  it('loads sections, selects the first, and computes progress', fakeAsync(() => {
    store.load('p-1');
    tick(400);
    expect(store.sections().length).toBe(8);
    expect(store.activeSection()?.key).toBe('synopsis');
    expect(store.progress()).toBeGreaterThan(0);
  }));

  it('marks dirty and recomputes word count on edit', fakeAsync(() => {
    store.load('p-1');
    tick(400);
    store.updateActiveContent('<p>one two three</p>');
    expect(store.dirty()).toBe(true);
    expect(store.activeSection()?.wordCount).toBe(3);
  }));

  it('clears dirty after save', fakeAsync(() => {
    store.load('p-1');
    tick(400);
    store.updateActiveContent('<p>changed</p>');
    store.save();
    tick(350);
    expect(store.dirty()).toBe(false);
    expect(store.lastSavedAt()).not.toBeNull();
  }));
});
