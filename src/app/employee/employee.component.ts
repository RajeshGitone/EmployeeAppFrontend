import { ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { EmployeeService } from '../services/employee.service';
import { AuthService } from '../services/auth.service';
import { Employee } from '../models/employee';

@Component({
  selector: 'app-employee',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './employee.component.html',
  styleUrls: ['./employee.component.css']
})
export class EmployeeComponent implements OnDestroy, OnInit {
  @ViewChild('employeeFormCard') private employeeFormCard?: ElementRef<HTMLElement>;
  @ViewChild('employeeForm') private employeeForm?: NgForm;

  employees: Employee[] = [];
  searchInput = '';
  appliedSearchTerm = '';
  employee: Employee = this.emptyEmployee();
  salaryInput: number | null = null;
  isEditMode = false;
  successMessage = '';
	role: string | null = null;						 
  private successTimeout?: ReturnType<typeof setTimeout>;

  constructor(
    private employeeService: EmployeeService,
    private auth: AuthService,
    private router: Router,
    private changeDetector: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
	this.role = this.auth.getRole();								
    this.loadEmployees();
  }

  ngOnDestroy(): void {
    if (this.successTimeout) {
      clearTimeout(this.successTimeout);
    }
  }

  emptyEmployee(): Employee {
  return { id: 0, name: '', department: '', salary: 0, joiningDate: '', userId: 0 };
   }

  loadEmployees(): void {
    this.employeeService.getAll().subscribe({
      next: data => this.employees = data,
      error: err => console.error(err)
    });
  }

  get filteredEmployees(): Employee[] {
    if (!this.appliedSearchTerm) {
      return this.employees;
    }

    return this.employees.filter(employee =>
      [employee.id, employee.name, employee.department, employee.salary, employee.joiningDate]
        .some(value => String(value ?? '').toLowerCase().includes(this.appliedSearchTerm))
    );
  }

  searchEmployees(): void {
    this.appliedSearchTerm = this.searchInput.trim().toLowerCase();
  }

  clearSearch(): void {
    this.searchInput = '';
    this.appliedSearchTerm = '';
  }

  save(): void {
    if (!this.employeeForm || this.employeeForm.invalid || this.salaryInput === null) {
      this.employeeForm?.control.markAllAsTouched();
      return;
    }

    this.employee.salary = this.salaryInput;

    if (this.isEditMode) {
      this.employeeService.update(this.employee.id, this.employee).subscribe({
        next: () => {
          this.loadEmployees();
          this.resetForm();
          this.showSuccess('Employee updated successfully');
        },
        error: err => console.error(err)
      });
    } else {
      this.employeeService.create(this.employee).subscribe({
        next: () => {
          this.loadEmployees();
          this.resetForm();
          this.showSuccess('Employee added successfully');
        },
        error: err => console.error(err)
      });
    }
  }

  edit(emp: Employee): void {
    this.employee = { ...emp };
    this.salaryInput = emp.salary;
    this.isEditMode = true;
    this.changeDetector.detectChanges();

    const formCard = this.employeeFormCard?.nativeElement;
    if (formCard) {
      formCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      formCard.querySelector<HTMLInputElement>('input')?.focus({ preventScroll: true });
    }
  }

canEdit(emp: Employee): boolean {
  if (this.role === 'Admin') return true;
  // User → avanga data mattum
  const currentUserId = this.auth.getUserId();
  return emp.userId === currentUserId;
}

  delete(id: number): void {
    if (confirm('Delete this employee?')) {
      this.employeeService.delete(id).subscribe({
        next: () => {
          this.loadEmployees();
          this.showSuccess('Employee deleted successfully');
        },
        error: err => console.error(err)
      });
    }
  }

  private showSuccess(message: string): void {
    this.successMessage = message;
    if (this.successTimeout) {
      clearTimeout(this.successTimeout);
    }
    this.successTimeout = setTimeout(() => this.successMessage = '', 3200);
  }

  resetForm(): void {
    this.employee = this.emptyEmployee();
    this.salaryInput = null;
    this.isEditMode = false;
    this.employeeForm?.resetForm({
      name: this.employee.name,
      department: this.employee.department,
      salary: this.salaryInput,
      joiningDate: this.employee.joiningDate
    });
  }

  isAdmin(): boolean {
    return this.role === 'Admin';
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}