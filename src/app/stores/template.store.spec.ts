import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { TemplateStore } from './template.store';

describe('TemplateStore', () => {
  let store: InstanceType<typeof TemplateStore>;

  beforeEach(() => {
    localStorage.removeItem('pgpt.templates.custom');
    TestBed.configureTestingModule({ providers: [provideHttpClient(), TemplateStore] });
    store = TestBed.inject(TemplateStore);
  });

  afterEach(() => localStorage.removeItem('pgpt.templates.custom'));

  it('loads exactly the two featured ProtocolGPT templates', fakeAsync(() => {
    store.load();
    tick(400);
    expect(store.templates().length).toBe(2);
    expect(store.featured().length).toBe(2);
    expect(store.featured()[0].id).toBe('standard-template');
    expect(store.featured()[1].id).toBe('stargardt-template');
  }));

  it('filters by category', fakeAsync(() => {
    store.load();
    tick(400);
    store.setCategory('Standard');
    expect(store.filtered().every((t) => t.category === 'Standard')).toBe(true);
    expect(store.filtered().length).toBe(1);
  }));

  it('adds a user template (persisted, never featured)', fakeAsync(() => {
    store.load();
    tick(400);
    const created = store.addTemplate({
      name: 'My Ophthalmology Template',
      description: 'For eye studies.',
      category: 'Neurology',
      phase: 'Phase II',
      sectionCount: 12,
      version: '1.0',
    });
    expect(created.featured).toBe(false);
    expect(store.templates().length).toBe(3);
    expect(store.featured().length).toBe(2); // Featured stays exactly two
    expect(store.filtered().some((t) => t.id === created.id)).toBe(true);
    expect(localStorage.getItem('pgpt.templates.custom')).toContain('My Ophthalmology Template');
  }));

  it('restores user templates from storage on load', fakeAsync(() => {
    store.addTemplate({
      name: 'Saved Template',
      description: 'persisted',
      category: 'General',
      phase: 'Phase I',
      sectionCount: 10,
      version: '1.0',
    });
    // A fresh store instance must rehydrate the custom template on load.
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), TemplateStore] });
    const fresh = TestBed.inject(TemplateStore);
    fresh.load();
    tick(400);
    expect(fresh.templates().some((t) => t.name === 'Saved Template')).toBe(true);
  }));
});
