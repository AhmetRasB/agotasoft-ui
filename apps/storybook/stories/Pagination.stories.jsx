import { useState } from 'react';
import { Pagination } from '@agotasoft/ui';

export default { title: 'Navigation/Pagination', component: Pagination };

function Demo({ total = 1312, start = 5 }) {
  const [page, setPage] = useState(start);
  const [size, setSize] = useState(25);
  return (
    <div className="flex max-w-3xl flex-col gap-2">
      <Pagination page={page} pageSize={size} total={total} onPageChange={setPage} onPageSizeChange={(s) => { setSize(s); setPage(1); }} />
      <p className="text-label text-muted-foreground" data-testid="state">page {page}, size {size}</p>
    </div>
  );
}

export const Default = { render: () => <Demo /> };
export const FewPages = { render: () => <Demo total={60} start={1} /> };

function CursorDemo() {
  const [state, setState] = useState({ page: 1, size: 25 });
  const pages = 3; // the API says there is no next cursor after page 3
  return (
    <div className="flex flex-col gap-3">
      <Pagination
        page={state.page}
        pageSize={state.size}
        hasNext={state.page < pages}
        onPageChange={(page) => setState((s) => ({ ...s, page }))}
        onPageSizeChange={(size) => setState({ page: 1, size })}
      />
      <p className="text-label text-muted-foreground" data-testid="state">page {state.page}, size {state.size}</p>
    </div>
  );
}

export const Cursor = { render: () => <CursorDemo /> };
