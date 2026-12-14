export interface Employee {
  id: number;
  name: string;
  department: string;
  salary: number;
  joiningDate: string;
  userId: number | null;  // NEW
}