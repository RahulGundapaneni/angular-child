import { ApplicationConfig, Type, ApplicationRef } from '@angular/core';
import { bootstrapApplication as platformBootstrapApplication } from '@angular/platform-browser';

type BootstrapFn = <T>(component: Type<T>, config?: ApplicationConfig) => Promise<ApplicationRef>;

export const BootstrapWrapper: { bootstrapApplication: BootstrapFn } = {
  bootstrapApplication: platformBootstrapApplication,
};
