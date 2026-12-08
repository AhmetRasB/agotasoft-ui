import type { ReactNode } from 'react';

export interface LinkRenderProps {
  href: string;
  className: string;
  'aria-current'?: 'page';
  children: ReactNode;
}

/** Plugs a router's link component in, e.g. `(p) => <NextLink {...p} />`. Default: a plain <a>. */
export type RenderLink = (props: LinkRenderProps) => ReactNode;
