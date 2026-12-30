/**
 * @registry
 * name="data-table"
 * type="block"
 * title="Data Table"
 * description="Multi-era pixel data table with instant search, column sorting, row selection with bulk actions, and pagination."
 * dependencies="clsx,tailwind-merge"
 * registryDependencies="nibble-styles,nibble-provider,pixel-icons"
 */

import * as React from "react";
import { cn } from "../lib/cn";
import { usePixelSound } from "../provider/NibbleProvider";
import { CloseIcon, SearchIcon } from "../icons";

export interface DataTableColumn<T> {
  key: string;
  header: React.ReactNode;
  sortable?: boolean;
  align?: "left" | "center" | "right";
  width?: string;
  render?: (row: T, index: number) => React.ReactNode;
  sortValue?: (row: T) => string | number | boolean | null | undefined;
  searchValue?: (row: T) => string;
}

export interface DataTableSortState {
  key: string;
  direction: "asc" | "desc";
}

export interface DataTableProps<T>
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  columns: DataTableColumn<T>[];
  data: T[];
  rowKey?: keyof T | ((row: T, index: number) => string);
  searchable?: boolean;
  searchPlaceholder?: string;
  pageSize?: number;
  selectable?: boolean;
  selectedKeys?: string[];
  defaultSelectedKeys?: string[];
  onSelectionChange?: (keys: string[], rows: T[]) => void;
  onRowClick?: (row: T, index: number) => void;
  emptyMessage?: React.ReactNode;
  bulkActions?: (selectedRows: T[]) => React.ReactNode;
  title?: React.ReactNode;
  className?: string;
}

function SortArrows({ direction }: { direction?: "asc" | "desc" }) {
  const upActive = direction === "asc";
  const downActive = direction === "desc";
  return (
    <svg
      width={12}
      height={12}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      fill="currentColor"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* Up arrow */}
      <g opacity={upActive ? 1 : 0.35}>
        <rect x="7" y="2" width="2" height="2" />
        <rect x="5" y="4" width="6" height="2" />
        <rect x="3" y="6" width="10" height="1" />
      </g>
      {/* Down arrow */}
      <g opacity={downActive ? 1 : 0.35}>
        <rect x="3" y="9" width="10" height="1" />
        <rect x="5" y="10" width="6" height="2" />
        <rect x="7" y="12" width="2" height="2" />
      </g>
    </svg>
  );
}

function ArrowLeftPixel() {
  return (
    <svg
      width={12}
      height={12}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x="9" y="3" width="2" height="2" />
      <rect x="7" y="5" width="2" height="2" />
      <rect x="5" y="7" width="2" height="2" />
      <rect x="7" y="9" width="2" height="2" />
      <rect x="9" y="11" width="2" height="2" />
    </svg>
  );
}

function ArrowRightPixel() {
  return (
    <svg
      width={12}
      height={12}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x="5" y="3" width="2" height="2" />
      <rect x="7" y="5" width="2" height="2" />
      <rect x="9" y="7" width="2" height="2" />
      <rect x="7" y="9" width="2" height="2" />
      <rect x="5" y="11" width="2" height="2" />
    </svg>
  );
}

function getRawFieldValue<T>(row: T, key: string): unknown {
  if (row && typeof row === "object") {
    return (row as Record<string, unknown>)[key];
  }
  return undefined;
}

function stringifySearchable(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return String(value);
  }
  return "";
}

function compareValues(a: unknown, b: unknown): number {
  const aNil = a === null || a === undefined;
  const bNil = b === null || b === undefined;
  if (aNil && bNil) return 0;
  if (aNil) return 1;
  if (bNil) return -1;

  if (typeof a === "number" && typeof b === "number") {
    return a - b;
  }
  if (typeof a === "boolean" && typeof b === "boolean") {
    return Number(a) - Number(b);
  }
  return String(a).localeCompare(String(b), undefined, {
    numeric: true,
    sensitivity: "base",
  });
}

function getAlignClass(align?: "left" | "center" | "right"): string {
  if (align === "center") return "text-center";
  if (align === "right") return "text-right";
  return "text-left";
}

function getAlignJustify(align?: "left" | "center" | "right"): string {
  if (align === "center") return "justify-center";
  if (align === "right") return "justify-end";
  return "justify-start";
}

function resolveRowKey<T>(
  row: T,
  index: number,
  rowKey?: keyof T | ((row: T, index: number) => string),
): string {
  if (typeof rowKey === "function") {
    return rowKey(row, index);
  }
  if (rowKey !== undefined) {
    if (row && typeof row === "object") {
      const value = (row as Record<PropertyKey, unknown>)[rowKey];
      if (value !== undefined && value !== null) {
        return String(value);
      }
    }
    return String(index);
  }
  if (row && typeof row === "object") {
    const id = (row as { id?: unknown }).id;
    if (id !== undefined && id !== null) {
      return String(id);
    }
  }
  return String(index);
}

/**
 * Multi-era pixel data table with search, sorting, row selection, bulk actions, and pagination.
 */
export function DataTable<T>({
  columns,
  data,
  rowKey,
  searchable = true,
  searchPlaceholder = "Search records...",
  pageSize = 5,
  selectable = false,
  selectedKeys: controlledSelectedKeys,
  defaultSelectedKeys = [],
  onSelectionChange,
  onRowClick,
  emptyMessage = "No matching records.",
  bulkActions,
  title,
  className,
  ...rest
}: DataTableProps<T>) {
  const { playSound } = usePixelSound();
  const safePageSize = Math.max(1, Math.floor(pageSize));

  const [query, setQuery] = React.useState("");
  const [sort, setSort] = React.useState<DataTableSortState | null>(null);
  const [page, setPage] = React.useState(1);
  const [internalSelected, setInternalSelected] = React.useState<string[]>(
    defaultSelectedKeys,
  );

  const selectedKeys = controlledSelectedKeys ?? internalSelected;
  const selectedSet = React.useMemo(
    () => new Set(selectedKeys),
    [selectedKeys],
  );

  // Build stable key -> row map across all data
  const indexedRows = React.useMemo(
    () =>
      data.map((row, index) => ({
        row,
        index,
        key: resolveRowKey(row, index, rowKey),
      })),
    [data, rowKey],
  );

  const filteredRows = React.useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return indexedRows;
    return indexedRows.filter(({ row }) => {
      for (const col of columns) {
        const text = col.searchValue
          ? col.searchValue(row)
          : stringifySearchable(getRawFieldValue(row, col.key));
        if (text.toLowerCase().includes(trimmed)) return true;
      }
      if (row && typeof row === "object") {
        for (const val of Object.values(row as Record<string, unknown>)) {
          if (stringifySearchable(val).toLowerCase().includes(trimmed)) {
            return true;
          }
        }
      }
      return false;
    });
  }, [indexedRows, columns, query]);

  const sortedRows = React.useMemo(() => {
    if (!sort) return filteredRows;
    const col = columns.find((c) => c.key === sort.key);
    if (!col) return filteredRows;
    const copy = [...filteredRows];
    copy.sort((a, b) => {
      const valA = col.sortValue
        ? col.sortValue(a.row)
        : getRawFieldValue(a.row, col.key);
      const valB = col.sortValue
        ? col.sortValue(b.row)
        : getRawFieldValue(b.row, col.key);
      const cmp = compareValues(valA, valB);
      return sort.direction === "asc" ? cmp : -cmp;
    });
    return copy;
  }, [filteredRows, columns, sort]);

  const totalCount = sortedRows.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / safePageSize));
  const currentPage = Math.min(page, totalPages);

  React.useEffect(() => {
    if (page !== currentPage) {
      setPage(currentPage);
    }
  }, [page, currentPage]);

  const startIndex = totalCount === 0 ? 0 : (currentPage - 1) * safePageSize;
  const endIndex = Math.min(startIndex + safePageSize, totalCount);
  const pageRows = React.useMemo(
    () => sortedRows.slice(startIndex, endIndex),
    [sortedRows, startIndex, endIndex],
  );

  const pageKeys = React.useMemo(() => pageRows.map((r) => r.key), [pageRows]);
  const selectedOnPageCount = pageKeys.filter((k) => selectedSet.has(k)).length;
  const allOnPageSelected =
    pageKeys.length > 0 && selectedOnPageCount === pageKeys.length;
  const someOnPageSelected =
    selectedOnPageCount > 0 && selectedOnPageCount < pageKeys.length;

  const selectAllRef = React.useRef<HTMLInputElement | null>(null);
  React.useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someOnPageSelected;
    }
  }, [someOnPageSelected]);

  const selectedRows = React.useMemo(
    () => indexedRows.filter((item) => selectedSet.has(item.key)).map((i) => i.row),
    [indexedRows, selectedSet],
  );

  const updateSelection = React.useCallback(
    (nextKeys: string[]) => {
      const nextSet = new Set(nextKeys);
      const nextRows = indexedRows
        .filter((item) => nextSet.has(item.key))
        .map((i) => i.row);
      if (controlledSelectedKeys === undefined) {
        setInternalSelected(nextKeys);
      }
      onSelectionChange?.(nextKeys, nextRows);
    },
    [controlledSelectedKeys, indexedRows, onSelectionChange],
  );

  const handleToggleSort = (columnKey: string) => {
    playSound("blip");
    setSort((prev) => {
      if (!prev || prev.key !== columnKey) {
        return { key: columnKey, direction: "asc" };
      }
      if (prev.direction === "asc") {
        return { key: columnKey, direction: "desc" };
      }
      return null;
    });
  };

  const handleToggleRow = (key: string) => {
    playSound("toggle");
    if (selectedSet.has(key)) {
      updateSelection(selectedKeys.filter((k) => k !== key));
    } else {
      updateSelection([...selectedKeys, key]);
    }
  };

  const handleToggleSelectAllPage = () => {
    playSound("toggle");
    if (allOnPageSelected) {
      const pageKeySet = new Set(pageKeys);
      updateSelection(selectedKeys.filter((k) => !pageKeySet.has(k)));
    } else {
      const merged = new Set(selectedKeys);
      for (const k of pageKeys) merged.add(k);
      updateSelection(Array.from(merged));
    }
  };

  const handleSearchChange = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  const rangeStart = totalCount === 0 ? 0 : startIndex + 1;
  const colSpan = columns.length + (selectable ? 1 : 0);

  return (
    <div
      className={cn("nb-frame flex flex-col overflow-hidden", className)}
      data-slot="data-table"
      {...rest}
    >
      {/* Header / Toolbar */}
      {(title || searchable) && (
        <div
          className="flex flex-wrap items-center justify-between gap-2 px-3 py-2"
          style={{
            backgroundColor: "var(--nb-surface-alt)",
            borderBottom: "var(--nb-border-width) solid var(--nb-border)",
          }}
        >
          {title ? (
            <div
              className="nb-font-display text-sm font-bold tracking-wide uppercase"
              style={{ color: "var(--nb-fg)" }}
            >
              {title}
            </div>
          ) : (
            <div />
          )}

          {searchable && (
            <div className="nb-inset relative flex w-full min-w-0 items-center gap-1.5 px-2 py-1 sm:w-auto sm:max-w-xs sm:min-w-[180px]">
              <SearchIcon
                size={14}
                style={{ color: "var(--nb-muted)" }}
                className="shrink-0"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="w-full bg-transparent text-base sm:text-xs focus-visible:outline-none"
                style={{
                  color: "var(--nb-fg)",
                  fontFamily: "var(--nb-font-body)",
                }}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => handleSearchChange("")}
                  aria-label="Clear search"
                  className="nb-interactive inline-flex h-4 w-4 items-center justify-center"
                  style={{ color: "var(--nb-muted)" }}
                >
                  <CloseIcon size={12} />
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Bulk actions bar */}
      {selectable && selectedKeys.length > 0 && (
        <div
          className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 text-xs"
          role="region"
          aria-label="Bulk actions"
          style={{
            backgroundColor: "color-mix(in srgb, var(--nb-accent) 14%, var(--nb-surface))",
            borderBottom: "var(--nb-border-width) solid var(--nb-border)",
            color: "var(--nb-fg)",
          }}
        >
          <div className="flex items-center gap-2 font-bold">
            <span
              className="inline-block px-1.5 py-0.5 text-[11px]"
              style={{
                backgroundColor: "var(--nb-accent)",
                color: "var(--nb-accent-fg)",
              }}
            >
              {selectedKeys.length}
            </span>
            <span>selected</span>
            <button
              type="button"
              onClick={() => {
                playSound("toggle");
                updateSelection([]);
              }}
              className="nb-interactive underline underline-offset-2"
              style={{ color: "var(--nb-muted)" }}
            >
              Clear
            </button>
          </div>
          {bulkActions && (
            <div className="flex flex-wrap items-center gap-1.5">
              {bulkActions(selectedRows)}
            </div>
          )}
        </div>
      )}

      {/* Table */}
      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr
              style={{
                backgroundColor: "var(--nb-surface-alt)",
                borderBottom: "var(--nb-border-width) solid var(--nb-border)",
                color: "var(--nb-fg)",
              }}
            >
              {selectable && (
                <th className="w-10 px-3 py-2 text-center">
                  <input
                    ref={selectAllRef}
                    type="checkbox"
                    checked={allOnPageSelected}
                    disabled={pageRows.length === 0}
                    onChange={handleToggleSelectAllPage}
                    aria-label="Select all rows on current page"
                    className="h-3.5 w-3.5 cursor-pointer accent-[var(--nb-accent)]"
                  />
                </th>
              )}
              {columns.map((col) => {
                const isSorted = sort?.key === col.key;
                const ariaSort = col.sortable
                  ? isSorted
                    ? sort.direction === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                  : undefined;

                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={ariaSort}
                    style={col.width ? { width: col.width } : undefined}
                    className={cn(
                      "px-3 py-2 font-bold uppercase tracking-wide whitespace-nowrap",
                      getAlignClass(col.align),
                    )}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        onClick={() => handleToggleSort(col.key)}
                        className={cn(
                          "nb-interactive inline-flex items-center gap-1.5 uppercase",
                          getAlignJustify(col.align),
                        )}
                        style={{
                          color: isSorted ? "var(--nb-accent)" : "var(--nb-fg)",
                        }}
                      >
                        <span>{col.header}</span>
                        <SortArrows
                          direction={isSorted ? sort.direction : undefined}
                        />
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {pageRows.length === 0 ? (
              <tr>
                <td
                  colSpan={colSpan}
                  className="px-4 py-8 text-center text-xs"
                  style={{ color: "var(--nb-muted)" }}
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              pageRows.map(({ row, index, key }) => {
                const isSelected = selectedSet.has(key);
                return (
                  <tr
                    key={key}
                    data-selected={isSelected ? "true" : "false"}
                    onClick={(event) => {
                      if (!onRowClick) return;
                      const target = event.target as HTMLElement | null;
                      if (
                        target?.closest(
                          'input, button, a, select, textarea, [role="button"]',
                        )
                      ) {
                        return;
                      }
                      playSound("blip");
                      onRowClick(row, index);
                    }}
                    style={{
                      backgroundColor: isSelected
                        ? "color-mix(in srgb, var(--nb-accent) 12%, var(--nb-surface))"
                        : "var(--nb-surface)",
                      borderBottom: "1px solid color-mix(in srgb, var(--nb-border) 35%, transparent)",
                      color: "var(--nb-fg)",
                    }}
                    className={cn(
                      onRowClick && "cursor-pointer",
                      "transition-colors hover:bg-[color-mix(in_srgb,var(--nb-surface-alt)_60%,var(--nb-surface))]",
                    )}
                  >
                    {selectable && (
                      <td className="w-10 px-3 py-2 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleRow(key)}
                          aria-label={`Select row ${key}`}
                          className="h-3.5 w-3.5 cursor-pointer accent-[var(--nb-accent)]"
                        />
                      </td>
                    )}
                    {columns.map((col) => {
                      const content = col.render
                        ? col.render(row, index)
                        : (getRawFieldValue(row, col.key) as React.ReactNode);
                      return (
                        <td
                          key={col.key}
                          className={cn("px-3 py-2", getAlignClass(col.align))}
                        >
                          {content}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer / Pagination */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
        style={{
          backgroundColor: "var(--nb-surface-alt)",
          borderTop: "var(--nb-border-width) solid var(--nb-border)",
          color: "var(--nb-muted)",
        }}
      >
        <div className="nb-font-mono tabular-nums" data-slot="table-range">
          {rangeStart}–{endIndex} / {totalCount}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => {
              playSound("blip");
              setPage((p) => Math.max(1, p - 1));
            }}
            aria-label="Previous page"
            className="nb-surface nb-interactive inline-flex items-center gap-1 px-2 py-1 text-[11px] font-bold"
            style={{ color: "var(--nb-fg)" }}
          >
            <ArrowLeftPixel />
            <span>Prev</span>
          </button>

          <span
            className="nb-font-mono px-2 tabular-nums text-[11px]"
            style={{ color: "var(--nb-fg)" }}
          >
            {currentPage} / {totalPages}
          </span>

          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => {
              playSound("blip");
              setPage((p) => Math.min(totalPages, p + 1));
            }}
            aria-label="Next page"
            className="nb-surface nb-interactive inline-flex items-center gap-1 px-2 py-1 text-[11px] font-bold"
            style={{ color: "var(--nb-fg)" }}
          >
            <span>Next</span>
            <ArrowRightPixel />
          </button>
        </div>
      </div>
    </div>
  );
}
