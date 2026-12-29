import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let auth: jasmine.SpyObj<AuthService>;
  let router: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    auth = jasmine.createSpyObj<AuthService>('AuthService', ['login']);
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        { provide: AuthService, useValue: auth },
        { provide: Router, useValue: router }
      ]
    }).compileComponents();
  });

  it('shows a success graphic before navigating to employees', fakeAsync(() => {
    auth.login.and.returnValue(of({ token: 'token', role: 'Employee', expiry: '' }));
    const fixture = TestBed.createComponent(LoginComponent);
    const component = fixture.componentInstance;
    component.username = 'jane';
    component.password = 'password';

    component.onLogin();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('LOGIN SUCCESSFUL');
    expect(fixture.nativeElement.querySelector('.success-icon')).toBeTruthy();
    expect(router.navigate).not.toHaveBeenCalled();

    tick(1200);

    expect(router.navigate).toHaveBeenCalledWith(['/employees']);
  }));

  it('shows an error and allows another attempt when login fails', () => {
    auth.login.and.returnValue(throwError(() => new Error('Unauthorized')));
    const fixture = TestBed.createComponent(LoginComponent);
    const component = fixture.componentInstance;
    component.username = 'jane';
    component.password = 'wrong';

    component.onLogin();
    fixture.detectChanges();

    expect(component.isSubmitting).toBeFalse();
    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent)
      .toContain('Invalid username or password');
  });
});
