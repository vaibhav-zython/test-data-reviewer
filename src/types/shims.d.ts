declare module "react" {
  export type ReactNode = any;
  export type ReactElement = any;
  export interface FC<P = {}> {
    (props: P & { children?: ReactNode }): ReactElement | null;
  }
  export type Dispatch<A> = (value: A) => void;
  export type SetStateAction<S> = S | ((prevState: S) => S);
  export function useState<S>(initialState: S | (() => S)): [S, Dispatch<SetStateAction<S>>];
  export function useState<S = undefined>(): [S | undefined, Dispatch<SetStateAction<S | undefined>>];
  export function useEffect(effect: () => void | (() => void), deps?: any[]): void;
  export function useMemo<T>(factory: () => T, deps: any[] | undefined): T;
  export function useRef<T>(initialValue: T): { current: T };
  export function useCallback<T extends (...args: any[]) => unknown>(callback: T, deps: any[]): T;
  export function useContext<T>(context: any): T;
  export type ChangeEvent<T = EventTarget> = Event & { target: T };
  export type PropsWithChildren<P> = P & { children?: ReactNode };
  export const StrictMode: any;
  const React: {
    createElement: (...args: any[]) => ReactElement;
  };
  export default React;
}

declare module "react-dom/client" {
  export function createRoot(container: Element | DocumentFragment): {
    render(children: any): void;
  };
}

declare module "react/jsx-runtime" {
  export const jsx: any;
  export const jsxs: any;
  export const Fragment: any;
}

declare namespace JSX {
  interface IntrinsicElements {
    [elemName: string]: any;
  }
}

declare module "react-toastify" {
  export const ToastContainer: any;
  export const toast: {
    success(message: string): void;
    error(message: string): void;
    info(message: string): void;
    warn(message: string): void;
  };
}

declare module "@monaco-editor/react" {
  export type OnChange = (value: string | undefined) => void;
  const Editor: any;
  export default Editor;
}

declare module "zustand" {
  type StateCreator<T> = (...args: any[]) => T;
  export function create<T>(): (creator: StateCreator<T>) => () => T;
  export function create<T>(creator: StateCreator<T>): () => T;
}

declare module "clsx" {
  function clsx(...inputs: any[]): string;
  export default clsx;
}

declare module "vite/client" {
  export const env: Record<string, string>;
}
