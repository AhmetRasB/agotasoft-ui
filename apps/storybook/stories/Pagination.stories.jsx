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
