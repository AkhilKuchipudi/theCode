import { Component } from '@angular/core';
import { LegalDocumentShellComponent } from '../../components/legal-document-shell/legal-document-shell.component';
import { TERMS_DOC } from '../../data/legal.data';

@Component({
  selector: 'app-terms-page',
  standalone: true,
  imports: [LegalDocumentShellComponent],
  template: `<app-legal-document-shell [doc]="doc" />`
})
export class TermsPageComponent {
  readonly doc = TERMS_DOC;
}
