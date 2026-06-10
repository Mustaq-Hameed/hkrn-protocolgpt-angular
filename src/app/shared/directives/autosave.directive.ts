import { Directive, OnInit, inject, input, output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DestroyRef } from '@angular/core';
import { Subject, debounceTime } from 'rxjs';

/**
 * Debounced autosave trigger. Listens for `input` events on the host and emits
 * `autosave` after a quiet period (ARCH.md uses RxJS for debounce; UI state
 * stays in signals).
 *
 * Usage: `<textarea appAutosave [appAutosaveDelay]="1500" (autosave)="save()">`
 */
@Directive({
  selector: '[appAutosave]',
  host: { '(input)': 'ping()' },
})
export class AutosaveDirective implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  readonly appAutosaveDelay = input<number>(1200);
  readonly autosave = output<void>();

  private readonly pings = new Subject<void>();

  ngOnInit(): void {
    this.pings
      .pipe(debounceTime(this.appAutosaveDelay()), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.autosave.emit());
  }

  protected ping(): void {
    this.pings.next();
  }
}
