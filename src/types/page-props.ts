// import { EmptyObject as _EmptyObject, Simplify } from "type-fest";

// // Utility type to remove symbol keys from an object
// type WithoutSymbols<T> = Pick<T, Extract<keyof T, string | number>>;
// type EmptyObject = WithoutSymbols<_EmptyObject>;

// // Recursive type to extract route parameters from a route string
// type RouteParams<Route extends string> =
//   Route extends `${string}[${infer Param}]${infer Rest}`
//     ? Simplify<{ [K in Param]: string } & RouteParams<Rest>>
//     : EmptyObject;

// // Type representing the props passed to a Next.js page component
// export type PageProps<Route extends string = ""> =
//  {
//   params: Promise<Route extends "" ? EmptyObject : RouteParams<Route>>;
//   searchParams: Promise<Record<string, string | string[] | undefined>>;
// };