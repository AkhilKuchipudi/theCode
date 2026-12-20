import { Component } from '@angular/core';
import { LegalDocumentShellComponent } from '../../components/legal-document-shell/legal-document-shell.component';
import { PRIVACY_DOC } from '../../data/legal.data';

@Component({
  selector: 'app-privacy-page',
  standalone: true,
  imports: [LegalDocumentShellComponent],
  template: `<app-legal-document-shell [doc]="doc" />`
})
export class PrivacyPageComponent {
  readonly doc = PRIVACY_DOC;
}
