// Copyright The Linux Foundation and each contributor to CommunityBridge.
// SPDX-License-Identifier: MIT

import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { IndividualDashboardComponent } from './individual-dashboard.component';
import { RouterTestingModule } from '@angular/router/testing';
import { AlertService } from 'src/app/shared/services/alert.service';
import { HttpClientModule } from '@angular/common/http';
import { StorageService } from 'src/app/shared/services/storage.service';
import { ClaContributorService } from 'src/app/core/services/cla-contributor.service';
import { throwError } from 'rxjs';

describe('IndividualDashboardComponent', () => {
    let component: IndividualDashboardComponent;
    let fixture: ComponentFixture<IndividualDashboardComponent>;

    beforeEach(waitForAsync(() => {
        TestBed.configureTestingModule({
            declarations: [IndividualDashboardComponent],
            imports: [RouterTestingModule, HttpClientModule],
            providers: [AlertService, StorageService]
        })
            .compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(IndividualDashboardComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('a refused signature request', () => {
        let claContributorService: ClaContributorService;
        let alertService: AlertService;

        beforeEach(() => {
            claContributorService = TestBed.inject(ClaContributorService);
            alertService = TestBed.inject(AlertService);
            spyOn(alertService, 'error');
            component.hasGerrit = null as any;
            component.activeSignatureModel = { return_url: 'https://github.com/org/repo/pull/1' } as any;
            component.status = 'Pending';
        });

        it('shows the message of a v4 error and leaves "Preparing CLA"', () => {
            spyOn(claContributorService, 'postIndividualSignatureRequest').and.returnValue(
                throwError({ error: { Code: '400', Message: 'the previous signature was invalidated' } })
            );

            component.postIndivdualRequestSignature();

            expect(alertService.error).toHaveBeenCalledOnceWith('the previous signature was invalidated');
            expect(component.status).toBe('Failed');
        });

        it('still shows the errors of a legacy answer', () => {
            spyOn(claContributorService, 'postIndividualSignatureRequest').and.returnValue(
                throwError({ error: { errors: { project_id: 'not found' } } })
            );

            component.postIndivdualRequestSignature();

            expect(alertService.error).toHaveBeenCalledOnceWith('project_id: not found');
            expect(component.status).toBe('Failed');
        });

        it('leaves "Preparing CLA" when the active signature lookup fails', () => {
            spyOn(claContributorService, 'getUserActiveSignature').and.returnValue(
                throwError({ error: { message: 'lookup failed' } })
            );

            component.findActiveSignature();

            expect(alertService.error).toHaveBeenCalledOnceWith('lookup failed');
            expect(component.status).toBe('Failed');
        });
    });
});
