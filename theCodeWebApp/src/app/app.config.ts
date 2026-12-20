import { ApplicationConfig, InjectionToken, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { FirebaseApp } from 'firebase/app';
import { routes } from './app.routes';
import { getFirebaseApp } from './firebase';

export const FIREBASE_APP = new InjectionToken<FirebaseApp>('FIREBASE_APP');

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withInMemoryScrolling({
        scrollPositionRestoration: 'top',
        anchorScrolling: 'enabled'
      })
    ),
    { provide: FIREBASE_APP, useFactory: () => getFirebaseApp() },
    provideAppInitializer(() => {
      getFirebaseApp();
    })
  ]
};
