import type { Envelope, Employee, Page, Department, DepartmentDetail, Organization, User } from '@fde/types'
export type Transport = (url: string) => Promise<unknown>
export function createClient(base: string, transport: Transport) {
  async function get<T>(path: string): Promise<T> {
    const result = await transport(base.replace(/\/$/, '') + '/api/v1' + path) as Envelope<T>
    if (!result.success) throw new Error(result.message || result.code)
    return result.data
  }
  return {
    health: () => get<{status:string}>('/health'), me: () => get<User>('/me'),
    organization: () => get<Organization>('/organizations/current'),
    tree: () => get<Department[]>('/departments/tree'),
    department: (id: number) => get<DepartmentDetail>('/departments/' + id),
    employees: (page=1, size=20, search='', status='') => get<Page<Employee>>('/employees?' + 'page='+page+'&pageSize='+size+'&search='+encodeURIComponent(search)+'&status='+encodeURIComponent(status)),
    employee: (id:number) => get<Employee>('/employees/' + id)
  }
}
