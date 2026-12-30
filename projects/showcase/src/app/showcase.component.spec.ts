import { TestBed } from '@angular/core/testing';
import { ShowcaseComponent } from './showcase.component';
import { ShowcaseModule } from './showcase.module';

describe('ShowcaseComponent', () => {
  it('renders the chart selector', async () => {
    await TestBed.configureTestingModule({ imports: [ShowcaseModule] }).compileComponents();
    const fixture = TestBed.createComponent(ShowcaseComponent);
    fixture.detectChanges();

    const buttons = Array.from<HTMLButtonElement>(fixture.nativeElement.querySelectorAll('button'));
    expect(buttons.map(button => button.textContent?.trim())).toEqual(['Legacy', 'New', 'Both']);
  });
});
