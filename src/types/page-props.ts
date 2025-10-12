type RouteParams<Route extends string> = Route extends `${string}[${infer Param}]${infer Rest}`
  ? { [K in Param]: string } & RouteParams<Rest>
  : {};

export type PageProps<Route extends string = never> = {
  params: Promise<Route extends never ? Record<string, string | string[]> : RouteParams<Route>>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
