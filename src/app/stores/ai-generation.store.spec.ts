import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { AiGenerationStore } from './ai-generation.store';

describe('AiGenerationStore', () => {
  let store: InstanceType<typeof AiGenerationStore>;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), AiGenerationStore] });
    store = TestBed.inject(AiGenerationStore);
  });

  it('streams tokens then settles with citations and confidence', fakeAsync(() => {
    store.startGeneration('generate');
    expect(store.streaming()).toBe(true);
    tick(5000); // drain the simulated token stream
    expect(store.streaming()).toBe(false);
    expect(store.streamText().length).toBeGreaterThan(0);
    expect(store.citations().length).toBe(2);
    expect(store.confidence()).toBe(0.83);
  }));

  it('clears generation state', fakeAsync(() => {
    store.startGeneration('improve');
    tick(5000);
    store.clearGeneration();
    expect(store.streamText()).toBe('');
    expect(store.confidence()).toBeNull();
  }));

  it('loads review items and records decisions', fakeAsync(() => {
    store.loadReview();
    tick(400);
    expect(store.reviewItems().length).toBe(3);
    store.decideReview('r-1', 'accepted');
    expect(store.reviewItems().find((r) => r.id === 'r-1')?.decision).toBe('accepted');
  }));
});
