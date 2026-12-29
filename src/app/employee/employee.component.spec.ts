import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { Employee } from '../models/employee';
import { AuthService } from '../services/auth.service';
import { EmployeeService } from '../services/employee.service';
import { EmployeeComponent } from './employee.component';

describe('EmployeeComponent search', () => {
  let employeeService: jasmine.SpyObj<EmployeeService>;
  let auth: jasmine.SpyObj<AuthService>;
  let router: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    employeeService = jasmine.createSpyObj<EmployeeService>(
      'EmployeeService',
      ['getAll', 'create', 'update', 'delete']
    );
    employeeService.getAll.and.returnValue(of([]));
    auth = jasmine.createSpyObj<AuthService>('AuthService', ['getRole', 'getUserId', 'logout']);
    auth.getRole.and.returnValue('Admin');
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [EmployeeComponent],
      providers: [
        { provide: EmployeeService, useValue: employeeService },
        { provide: AuthService, useValue: auth },
        { provide: Router, useValue: router }
      ]
    }).compileComponents();
  });

  it('filters employee records by text and numeric fields, and clears the filter', () => {
    const fixture = TestBed.createComponent(EmployeeComponent);
    const component = fixture.componentInstance;
    const employees: Employee[] = [
      {
        id: 12,
        name: 'Jordan Lee',
        department: 'People Operations',
        salary: 72000,
        joiningDate: '2022-05-10',
        userId: 12
      },
      {
        id: 13,
        name: 'Taylor Reed',
        department: 'Engineering',
        salary: 91000,
        joiningDate: '2023-08-21',
        userId: 13
      }
    ];
    component.employees = employees;

    component.searchInput = '  PEOPLE ';
    component.searchEmployees();
    expect(component.filteredEmployees.map(employee => employee.id)).toEqual([12]);

    component.searchInput = '91000';
    component.searchEmployees();
    expect(component.filteredEmployees.map(employee => employee.id)).toEqual([13]);

    component.searchInput = 'not found';
    component.searchEmployees();
    expect(component.filteredEmployees).toEqual([]);

    component.clearSearch();
    expect(component.filteredEmployees).toEqual(employees);
  });
});
