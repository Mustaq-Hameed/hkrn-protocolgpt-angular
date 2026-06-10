import { fakeAsync, tick, TestBed } from '@angular/core/testing';
import { NotificationService } from './notification.service';

describe('NotificationService', () => {
  let service: NotificationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NotificationService);
  });

  it('starts empty', () => {
    expect(service.items().length).toBe(0);
  });

  it('queues a success notification and auto-dismisses it', fakeAsync(() => {
    service.success('Saved', 'Section persisted');
    expect(service.items().length).toBe(1);
    expect(service.items()[0].kind).toBe('success');
    tick(5000);
    expect(service.items().length).toBe(0);
  }));

  it('keeps error notifications sticky (no auto-dismiss)', fakeAsync(() => {
    const id = service.error('Generation failed');
    tick(60_000);
    expect(service.items().length).toBe(1);
    service.dismiss(id);
    expect(service.items().length).toBe(0);
  }));

  it('clears all notifications', () => {
    service.info('a');
    service.warning('b');
    service.clear();
    expect(service.items().length).toBe(0);
  });
});
