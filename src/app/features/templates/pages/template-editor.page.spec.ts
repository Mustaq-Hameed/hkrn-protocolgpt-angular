import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { TemplateEditorPage } from './template-editor.page';

describe('TemplateEditorPage', () => {
  let fixture: ComponentFixture<TemplateEditorPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TemplateEditorPage],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(TemplateEditorPage);
    fixture.componentRef.setInput('id', 'standard-template');
  });

  it('resolves the template from the store and renders its outline', fakeAsync(() => {
    fixture.detectChanges();
    tick(400);
    fixture.detectChanges();
    expect(fixture.componentInstance['template']()?.id).toBe('standard-template');
    expect(fixture.nativeElement.querySelectorAll('.pgpt-tpl-editor__nav-item').length).toBe(8);
  }));

  it('switches the active section', fakeAsync(() => {
    fixture.detectChanges();
    tick(400);
    fixture.componentInstance['select']('Endpoints');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.pgpt-tpl-editor__title').textContent).toContain(
      'Endpoints',
    );
  }));
});
