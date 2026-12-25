import { Box } from "@adapters/mui";

import React from "react";

import type {
  DatabaseColumn,
  DatabaseRow,
  DatabaseValue,
} from "../../../../study-session/components/shared/DatabaseTable/DatabaseTable";
import { DatabaseTable as SharedDatabaseTable } from "../../../../study-session/components/shared/DatabaseTable/DatabaseTable";
import type { BaseVideoComponent } from "../../VideoComponent";

export type { DatabaseColumn, DatabaseRow, DatabaseValue };

export interface IDatabaseTable extends BaseVideoComponent {
  type: "DATABASE_TABLE";
  columns: DatabaseColumn[];
  rows: DatabaseRow[];
  tableName?: string;
  maxHeight?: number | string;
  /** Zero-based row positions to emphasize. */
  highlightedRows?: number[];
}

export interface IDatabaseTableProps {
  comp: IDatabaseTable;
}

export const DatabaseTable: React.FC<IDatabaseTableProps> = ({ comp }) => (
  <Box
    sx={{
      position: "absolute",
      inset: 0,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      minHeight: 0,
    }}
  >
    <Box
      sx={{ width: "min(100%, 1180px)", maxHeight: "100%", overflow: "auto" }}
    >
      <SharedDatabaseTable
        columns={comp.columns}
        rows={comp.rows}
        tableName={comp.tableName}
        maxHeight={comp.maxHeight}
        highlightedRows={comp.highlightedRows}
      />
    </Box>
  </Box>
);

export default DatabaseTable;
