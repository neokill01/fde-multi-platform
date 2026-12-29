import type { Department } from '@fde/types'
export function flattenDepartments(nodes: Department[]): Department[] {
  return nodes.flatMap(node => [node, ...flattenDepartments(node.children)])
}
