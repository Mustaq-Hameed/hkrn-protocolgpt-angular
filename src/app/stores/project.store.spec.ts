import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { ProjectStore } from './project.store';

describe('ProjectStore', () => {
  let store: InstanceType<typeof ProjectStore>;

  beforeEach(() => {
    localStorage.removeItem('pgpt.projects.custom');
    TestBed.configureTestingModule({ providers: [provideHttpClient(), ProjectStore] });
    store = TestBed.inject(ProjectStore);
  });

  afterEach(() => localStorage.removeItem('pgpt.projects.custom'));

  it('loads projects (dev fixtures) and derives stats', fakeAsync(() => {
    store.load();
    expect(store.loading()).toBe(true);
    tick(450);
    expect(store.loading()).toBe(false);
    expect(store.projects().length).toBe(5);
    expect(store.stats().total).toBe(5);
    expect(store.stats().approved).toBe(1);
  }));

  it('creates a project that appears at the top of the list and persists', fakeAsync(() => {
    store.load();
    tick(450);
    const created = store.addProject({
      code: 'NCT-12345',
      title: 'New Study',
      indication: 'Condition X',
      therapeuticArea: 'Oncology',
      phase: 'Phase II',
      sponsor: 'Sponsor Inc',
    });
    expect(store.projects().length).toBe(6);
    expect(store.projects()[0].id).toBe(created.id);
    expect(store.projects()[0].status).toBe('draft');
    expect(store.projects()[0].sectionsTotal).toBe(15);
    expect(localStorage.getItem('pgpt.projects.custom')).toContain('New Study');
  }));

  it('filters by query', fakeAsync(() => {
    store.load();
    tick(450);
    store.setQuery('parkinson');
    expect(store.filtered().length).toBe(1);
    expect(store.filtered()[0].code).toBe('NCT-04990');
  }));

  it('filters by status', fakeAsync(() => {
    store.load();
    tick(450);
    store.setStatusFilter('draft');
    expect(store.filtered().every((p) => p.status === 'draft')).toBe(true);
    expect(store.filtered().length).toBe(2);
  }));
});
