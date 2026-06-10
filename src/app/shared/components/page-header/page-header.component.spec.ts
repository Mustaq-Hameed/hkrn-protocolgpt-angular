import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PageHeaderComponent } from './page-header.component';

@Component({
  imports: [PageHeaderComponent],
  template: `
    <pgpt-page-header heading="Projects" description="All studies" eyebrow="Workspace">
      <button actions class="act">New</button>
    </pgpt-page-header>
  `,
})
class HostComponent {}

describe('PageHeaderComponent', () => {
  let fixture: ComponentFixture<HostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
  });

  it('renders heading, description and eyebrow', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.pgpt-page-header__heading')?.textContent).toContain('Projects');
    expect(el.querySelector('.pgpt-page-header__description')?.textContent).toContain('All studies');
    expect(el.querySelector('.pgpt-page-header__eyebrow')?.textContent).toContain('Workspace');
  });

  it('projects [actions] content', () => {
    expect(fixture.nativeElement.querySelector('.pgpt-page-header__actions .act')).not.toBeNull();
  });
});
