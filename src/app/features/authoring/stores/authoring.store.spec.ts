import { TestBed } from '@angular/core/testing';
import { AuthoringStore } from './authoring.store';

describe('AuthoringStore.seedStudyInfo', () => {
  let store: InstanceType<typeof AuthoringStore>;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(AuthoringStore);
  });

  it('fills empty study-info fields', () => {
    store.seedStudyInfo({ 'si.indication': 'Stargardt Disease', 'si.studyPhase': 'Phase 2' });
    expect(store.values()['si.indication']).toBe('Stargardt Disease');
    expect(store.values()['si.studyPhase']).toBe('Phase 2');
  });

  it('never overwrites a value the author already provided', () => {
    store.setValue('si.protocolTitle', 'My Custom Title');
    store.seedStudyInfo({ 'si.protocolTitle': 'Project Title' });
    expect(store.values()['si.protocolTitle']).toBe('My Custom Title');
  });

  it('ignores blank seed values', () => {
    store.seedStudyInfo({ 'si.sponsor': '   ' });
    expect(store.values()['si.sponsor']).toBeUndefined();
  });
});
