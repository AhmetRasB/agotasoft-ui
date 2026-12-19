import { useEffect, useRef, useState } from "react";
import { FileX } from "lucide-react";
import {
  Button,
  Code,
  DataTable,
  EmptyState,
  FormField,
  StatusChip,
  TextField,
  formatDate,
} from "@agotasoft/ui";
import { invoices, statusLabel } from "./data/invoices.js";
import { journal, makeJournal } from "./data/journal.js";

export default { title: "Core/DataTable", component: DataTable };

const columns = [
  {
    id: "id",
    header: "Invoice",
    value: (r) => r.id,
    cell: (r) => <Code>{r.id}</Code>,
    sortable: true,
  },
  {
    id: "customer",
    header: "Customer",
    value: (r) => r.customer,
    sortable: true,
  },
  {
    id: "date",
    header: "Date",
    type: "date",
    value: (r) => new Date(r.date),
    cell: (r) => formatDate(r.date, { timeZone: "Europe/Istanbul" }),
    sortable: true,
  },
  {
    id: "status",
    header: "Status",
    value: (r) => statusLabel[r.status],
    cell: (r) => (
      <StatusChip status={r.status}>{statusLabel[r.status]}</StatusChip>
    ),
  },
  {
    id: "amount",
    header: "Amount",
    type: "money",
    value: (r) => r.amount,
    sortable: true,
    total: true,
  },
];

export const Default = {
  render: () => (
    <DataTable
      className="max-w-4xl"
      caption="Sales invoices"
      columns={columns}
      rows={invoices}
      rowId={(r) => r.id}
      totalLabel="Total"
    />
  ),
};

export const Empty = {
  render: () => (
    <DataTable
      className="max-w-4xl"
      caption="Sales invoices"
      captionHidden
      columns={columns}
      rows={[]}
      rowId={(r) => r.id}
      empty={
        <EmptyState
          icon={<FileX />}
          title="No invoices match the filters"
          description="Clear the filters to see all invoices."
        />
      }
    />
  ),
};

function SelectableTable() {
  const [ids, setIds] = useState(["FŞ-2026-0141"]);
  const [opened, setOpened] = useState("");
  return (
    <div className="flex max-w-4xl flex-col gap-2">
      <DataTable
        caption="Sales invoices"
        columns={columns}
        rows={invoices}
        rowId={(r) => r.id}
        totalLabel="Total"
        onRowClick={(r) => setOpened(r.id)}
        selectedIds={ids}
        onSelectionChange={setIds}
        bulkActions={
          <Button size="sm" variant="secondary">
            Send reminders
          </Button>
        }
      />
      <p className="text-label text-muted-foreground" data-testid="opened">
        Opened: {opened}
      </p>
    </div>
  );
}

/** Rows are one Tab stop: arrows move, Enter opens, Space selects. */
export const Selection = { render: () => <SelectableTable /> };

const journalColumns = [
  {
    id: "id",
    header: "Entry",
    value: (r) => r.id,
    cell: (r) => <Code>{r.id}</Code>,
    sortable: true,
  },
  {
    id: "date",
    header: "Date",
    type: "date",
    value: (r) => r.date,
    sortable: true,
  },
  { id: "code", header: "Account", value: (r) => r.code, sortable: true },
  { id: "name", header: "Account name", value: (r) => r.name, sortable: true },
  { id: "text", header: "Description", value: (r) => r.text },
  {
    id: "debit",
    header: "Debit",
    type: "money",
    value: (r) => r.debit,
    sortable: true,
    total: true,
  },
  {
    id: "credit",
    header: "Credit",
    type: "money",
    value: (r) => r.credit,
    sortable: true,
    total: true,
  },
];

function DeskTable() {
  const [query, setQuery] = useState("");
  return (
    <div className="flex max-w-2xl flex-col gap-2">
      <FormField label="Search entries">
        <TextField
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Account, description or amount"
        />
      </FormField>
      <DataTable
        caption="Journal, December 2026"
        columns={journalColumns}
        rows={journal}
        rowId={(r) => r.id}
        totalLabel="Total"
        maxHeight={360}
        stickyFirstColumn
        search={query}
      />
    </div>
  );
}

/** Desk screen: scrolls inside 360 px with the header and totals in view, the entry number stays when scrolling sideways, search ignores case and Turkish İ/ı. */
export const Desk = { render: () => <DeskTable /> };

function GridTable() {
  const [opened, setOpened] = useState("");
  return (
    <div className="flex max-w-2xl flex-col gap-2">
      <DataTable
        caption="Journal, December 2026"
        columns={journalColumns}
        rows={journal}
        rowId={(r) => r.id}
        totalLabel="Total"
        maxHeight={360}
        stickyFirstColumn
        cells
        onRowClick={(r) => setOpened(r.id)}
      />
      <p className="text-label text-muted-foreground" data-testid="opened">
        Opened: {opened}
      </p>
    </div>
  );
}

/** Spreadsheet keys: arrows move, Shift extends, Ctrl/⌘+C copies for Excel, the range's sum shows below; Enter or double click opens. */
export const Cells = { render: () => <GridTable /> };

const bigJournal = makeJournal(10000);

function BigTable() {
  const started = useRef(performance.now());
  const [ms, setMs] = useState(null);
  const [opened, setOpened] = useState("");
  useEffect(() => {
    // Time from the first render call to the committed table: sorting, totals and drawing the visible rows.
    const t = Math.round(performance.now() - started.current);
    window.__journalRenderMs = t;
    setMs(t);
  }, []);
  return (
    <div className="flex max-w-2xl flex-col gap-2">
      <DataTable
        caption="Journal, 10,000 lines"
        columns={journalColumns}
        rows={bigJournal}
        rowId={(r) => r.id}
        totalLabel="Total"
        defaultSort={{ id: "name", dir: "asc" }}
        maxHeight={420}
        stickyFirstColumn
        cells
        onRowClick={(r) => setOpened(r.id)}
      />
      <p className="text-label text-muted-foreground" data-testid="opened">
        Opened: {opened}
      </p>
      <p className="sr-only" data-testid="render-ms">
        {ms}
      </p>
    </div>
  );
}

/** 10,000 rows with `maxHeight`: only the visible rows are drawn; sorting, totals and keys still cover all of them. */
export const Journal10k = { render: () => <BigTable /> };

const ledgerColumns = [
  {
    id: "date",
    header: "Date",
    type: "date",
    value: (r) => r.date,
    sortable: true,
    width: 112,
  },
  {
    id: "id",
    header: "Entry",
    value: (r) => r.id,
    cell: (r) => <Code>{r.id}</Code>,
    sortable: true,
  },
  { id: "text", header: "Description", value: (r) => r.text },
  {
    id: "debit",
    header: "Debit",
    type: "money",
    value: (r) => r.debit,
    sortable: true,
  },
  {
    id: "credit",
    header: "Credit",
    type: "money",
    value: (r) => r.credit,
    sortable: true,
  },
];
const ledgerRows = journal.slice(0, 12);
const toParam = (s) => (s ? `${s.dir === "desc" ? "-" : ""}${s.id}` : "");
const fromParam = (p) =>
  p
    ? { id: p.replace(/^-/, ""), dir: p.startsWith("-") ? "desc" : "asc" }
    : null;

function LedgerTable() {
  // The sort lives outside the table, as in a list screen that keeps it in the URL (?sort=-date).
  const [param, setParam] = useState("date");
  return (
    <div className="flex max-w-2xl flex-col gap-2">
      <DataTable
        data-testid="ledger"
        caption="Account ledger 120.01, December 2026"
        columns={ledgerColumns}
        rows={ledgerRows}
        rowId={(r) => r.id}
        sort={fromParam(param)}
        onSortChange={(s) => setParam(toParam(s))}
        maxHeight={360}
        pinnedTop={[
          {
            id: "opening",
            label: "Carried forward (30.11.2026)",
            values: { debit: "18250.00", credit: "4100.00" },
          },
        ]}
        pinnedBottom={[
          {
            id: "totals",
            label: "Total (server)",
            values: { debit: "61842.37", credit: "27313.90" },
          },
          {
            id: "closing",
            label: "Closing balance (31.12.2026)",
            values: { debit: "34528.47" },
          },
        ]}
      />
      <p className="text-label text-muted-foreground" data-testid="sort-param">
        ?sort={param}
      </p>
    </div>
  );
}

/** Ledger: carried-forward and server totals pinned above and below the lines; the sort is controlled and kept as `?sort=-date`. */
export const Ledger = { render: () => <LedgerTable /> };

const cities = ["Bursa", "Antalya", "İstanbul", "İzmir", "Ankara", "Denizli"];
const parties = Array.from({ length: 40 }, (_, i) => {
  const balance = ((i * 7919) % 180000) - 40000;
  return {
    id: `120.01.${String(i + 1).padStart(3, "0")}`,
    name: `Örnek Cari ${i + 1} A.Ş.`,
    city: cities[i % cities.length],
    balance,
    overdue: i % 3 === 0 && balance > 0 ? balance : null,
  };
});
const partyColumns = [
  {
    id: "id",
    header: "Code",
    value: (r) => r.id,
    cell: (r) => <Code>{r.id}</Code>,
    width: 120,
  },
  { id: "name", header: "Name", value: (r) => r.name, sortable: true },
  { id: "city", header: "City", value: (r) => r.city, sortable: true },
  {
    id: "balance",
    header: "Balance",
    type: "money",
    value: (r) => r.balance,
    sortable: true,
  },
  {
    id: "overdue",
    header: "Overdue",
    type: "money",
    value: (r) => r.overdue,
    cell: (r) =>
      r.overdue ? (
        <span className="text-danger-fg">
          {r.overdue.toLocaleString("tr-TR", {
            style: "currency",
            currency: "TRY",
          })}
        </span>
      ) : (
        "—"
      ),
  },
];
const sum = (k) => parties.reduce((s, r) => s + (r[k] ?? 0), 0);

/**
 * List screen: the page (here a 480 px app panel that scrolls) moves and the summary bar stays at its bottom with the
 * figures that are not column sums.
 */
export const Summary = {
  render: () => (
    <div data-testid="panel" className="h-[480px] max-w-4xl overflow-auto">
      <DataTable
        data-testid="parties"
        caption="Parties"
        captionHidden
        columns={partyColumns}
        rows={parties}
        rowId={(r) => r.id}
        summary={{
          label: `Subtotal (${parties.length} parties)`,
          items: [
            {
              label: "Overdue",
              value: sum("overdue"),
              type: "money",
              tone: "danger",
            },
            { label: "Net balance", value: sum("balance"), type: "money" },
          ],
        }}
      />
    </div>
  ),
};
