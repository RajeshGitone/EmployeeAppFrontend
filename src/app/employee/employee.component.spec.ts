import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { Employee } from '../models/employee';
import { AuthService } from '../services/auth.service';
import { EmployeeService } from '../services/employee.service';
import { EmployeeComponent } from './employee.component';

describe('EmployeeComponent', () => {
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

  it('shows success feedback after an employee is added', () => {
    const fixture = TestBed.createComponent(EmployeeComponent);
    const component = fixture.componentInstance;
    const addedEmployee: Employee = {
      id: 1,
      name: 'Alex Morgan',
      department: 'Operations',
      salary: 72000,
      joiningDate: '2025-01-15',
      userId: 1
    };
    employeeService.create.and.returnValue(of(addedEmployee));

    fixture.detectChanges();
    component.employee = { ...addedEmployee, id: 0 };
    component.salaryInput = addedEmployee.salary;
    fixture.detectChanges();
    component.save();
    fixture.detectChanges();

    expect(component.successMessage).toBe('Employee added successfully');
    expect(fixture.nativeElement.textContent).toContain('Employee added successfully');
    expect(component.employee.name).toBe('');

    fixture.destroy();
  });

  it('requires all fields before creating an employee', () => {
    const fixture = TestBed.createComponent(EmployeeComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.save();
    fixture.detectChanges();

    expect(employeeService.create).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('Full name is required.');
    expect(fixture.nativeElement.textContent).toContain('Department is required.');
    expect(fixture.nativeElement.textContent).toContain('Salary is required.');
    expect(fixture.nativeElement.textContent).toContain('Joining date is required.');

    fixture.destroy();
  });

  it('rejects numbers in the employee full name', () => {
    const fixture = TestBed.createComponent(EmployeeComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.employee = {
      id: 0,
      name: 'Alex123',
      department: 'Operations',
      salary: 72000,
      joiningDate: '2025-01-15',
      userId: 0
    };
    component.salaryInput = 72000;
    fixture.detectChanges();
    component.save();
    fixture.detectChanges();

    expect(employeeService.create).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('Use letters only; numbers are not allowed.');

    fixture.destroy();
  });
});
