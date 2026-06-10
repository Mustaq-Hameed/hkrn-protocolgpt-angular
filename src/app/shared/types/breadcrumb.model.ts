/** One node in a breadcrumb trail. A missing route marks the current page. */
export interface BreadcrumbItem {
  readonly label: string;
  readonly route?: string;
}
