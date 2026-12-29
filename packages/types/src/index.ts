export interface Envelope<T> { success: boolean; code: string; message: string; data: T; traceId: string }
export interface Page<T> { page: number; pageSize: number; total: number; records: T[] }
export interface Employee { id: number; name: string; departmentId: number; departmentName: string; position: string; status: string }
export interface Department { id: number; name: string; parentId: number | null; children: Department[] }
export interface DepartmentDetail { id: number; name: string; parentId: number | null; members: Employee[] }
export interface Organization { id: number; name: string }
export interface User { id: number; name: string; organizationId: number }
