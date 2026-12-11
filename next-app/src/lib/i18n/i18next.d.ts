import 'i18next';

// English is the source language: its shape is the contract the other two must meet.
import type en from '../../messages/en.json';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common';
    resources: typeof en;
  }
}
