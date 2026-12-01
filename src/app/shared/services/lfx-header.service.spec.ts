// Copyright The Linux Foundation and each contributor to CommunityBridge.
// SPDX-License-Identifier: MIT

import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { LfxHeaderService } from './lfx-header.service';
import { AuthService } from './auth.service';
import { IntercomService } from './intercom.service';
import { environment } from '../../../environments/environment';

describe('LfxHeaderService', () => {
  let service: LfxHeaderService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: { userProfile$: of(null), auth0Options: { callbackUrl: '' } } },
        { provide: IntercomService, useValue: { shutdown: () => {} } },
      ],
    });
    service = TestBed.inject(LfxHeaderService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('links CLA Manager Login to the Company lens home', () => {
    const link = service.links.find((l) => l.title === 'CLA Manager Login');
    expect(link.url).toBe(environment.companyLensURL);
    expect(link.url).toMatch(/^https:\/\/app\.(dev\.)?lfx\.dev\/company$/);
  });
});
