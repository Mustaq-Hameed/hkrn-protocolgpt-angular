import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { AuthoringStore } from '../stores/authoring.store';
import { ProtocolEditorPage } from './protocol-editor.page';

describe('ProtocolEditorPage', () => {
  let fixture: ComponentFixture<ProtocolEditorPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProtocolEditorPage],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(ProtocolEditorPage);
    fixture.componentRef.setInput('projectId', 'p-1');
  });

  it('renders the 15 protocol sections (no Study Information) and no floating button', fakeAsync(() => {
    fixture.detectChanges();
    tick(450);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('pgpt-section-nav')).not.toBeNull();
    expect(el.querySelector('pgpt-section-editor')).not.toBeNull();
    expect(el.querySelector('pgpt-floating-ai-button')).toBeNull();
    expect(el.querySelectorAll('.pgpt-section-nav__item').length).toBe(15);
    // Sections are available immediately (no structure lock).
    expect(el.querySelector('.pgpt-section-nav__item--locked')).toBeNull();
  }));

  it('shows the recommendation panel by default (active section is a protocol section)', fakeAsync(() => {
    fixture.detectChanges();
    tick(450);
    fixture.detectChanges();
    expect(fixture.componentInstance['activeSectionId']()).toBe('s1');
    expect(fixture.nativeElement.querySelector('.pgpt-studio__col--right')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('pgpt-recommendation-panel')).not.toBeNull();
  }));

  it('changes the active section', fakeAsync(() => {
    fixture.detectChanges();
    tick(450);
    fixture.componentInstance['onSelect']('s4');
    expect(fixture.componentInstance['activeSectionId']()).toBe('s4');
  }));

  it('shows the recommendation panel for content sections, including References', fakeAsync(() => {
    fixture.detectChanges();
    tick(450);
    const store = TestBed.inject(AuthoringStore);
    store.setActive('s3'); // has decision-making subsections → panel shown
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('pgpt-recommendation-panel')).not.toBeNull();

    store.setActive('s15'); // References — now recommendation-enabled → panel shown
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('pgpt-recommendation-panel')).not.toBeNull();
  }));
});
