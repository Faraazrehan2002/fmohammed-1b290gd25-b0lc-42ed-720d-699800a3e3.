import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AuthService } from './auth.service';
import { LoginDto, AuthResponseDto } from '@taskmgmt/data';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AuthService],
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);

    // Clear localStorage before each test
    localStorage.clear();
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  describe('login', () => {
    it('should login and store token and user', (done) => {
      const loginDto: LoginDto = {
        email: 'test@example.com',
        password: 'password123',
      };

      const authResponse: AuthResponseDto = {
        accessToken: 'jwt-token',
        user: {
          id: 'user-id',
          email: 'test@example.com',
          role: 'Owner',
          organizationId: 'org-id',
        },
      };

      service.login(loginDto).subscribe({
        next: (response) => {
          expect(response).toEqual(authResponse);
          expect(service.getToken()).toBe('jwt-token');
          expect(service.getUser()).toEqual(authResponse.user);
          done();
        },
      });

      const req = httpMock.expectOne('http://localhost:3000/api/auth/login');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(loginDto);
      req.flush(authResponse);
    });

    it('should update authentication state on login', (done) => {
      const loginDto: LoginDto = {
        email: 'test@example.com',
        password: 'password123',
      };

      const authResponse: AuthResponseDto = {
        accessToken: 'jwt-token',
        user: {
          id: 'user-id',
          email: 'test@example.com',
          role: 'Owner',
          organizationId: 'org-id',
        },
      };

      let authState = false;
      service.isAuthenticated$.subscribe((isAuth) => {
        authState = isAuth;
      });

      expect(authState).toBe(false);

      service.login(loginDto).subscribe({
        next: () => {
          expect(authState).toBe(true);
          done();
        },
      });

      const req = httpMock.expectOne('http://localhost:3000/api/auth/login');
      req.flush(authResponse);
    });
  });

  describe('logout', () => {
    it('should clear token and user on logout', () => {
      localStorage.setItem('auth_token', 'token');
      localStorage.setItem('auth_user', JSON.stringify({ id: 'user-id' }));

      service.logout();

      expect(service.getToken()).toBeNull();
      expect(service.getUser()).toBeNull();
    });

    it('should update authentication state on logout', (done) => {
      localStorage.setItem('auth_token', 'token');
      let authState = true;

      service.isAuthenticated$.subscribe((isAuth) => {
        authState = isAuth;
      });

      service.logout();

      expect(authState).toBe(false);
      done();
    });
  });

  describe('getToken', () => {
    it('should return token from localStorage', () => {
      localStorage.setItem('auth_token', 'test-token');
      expect(service.getToken()).toBe('test-token');
    });

    it('should return null when no token exists', () => {
      expect(service.getToken()).toBeNull();
    });
  });

  describe('getUser', () => {
    it('should return user from localStorage', () => {
      const user = { id: 'user-id', email: 'test@example.com' };
      localStorage.setItem('auth_user', JSON.stringify(user));
      expect(service.getUser()).toEqual(user);
    });

    it('should return null when no user exists', () => {
      expect(service.getUser()).toBeNull();
    });
  });
});
