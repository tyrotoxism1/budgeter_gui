import { DataGrid, GridActionsCellItem, GridRowModes } from "@mui/x-data-grid";
import { setRef, Snackbar} from "@mui/material";
import type { AlertColor } from "@mui/material";
import type { GridColDef, GridRowModesModel } from "@mui/x-data-grid";
import { DatePicker } from "@mui/x-date-pickers";
import DeleteIcon from '@mui/icons-material/Delete';
import {Dialog, DialogTitle, DialogActions, Alert} from "@mui/material";
import IconButton from '@mui/material/IconButton';
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import CancelIcon from "@mui/icons-material/Close";
import { useState, useEffect } from "react";
import type { Transaction } from "../types/TransactionType";
import { apiCall } from "../service/apiService.ts";
import Select from "@mui/material/Select";
import type { SelectChangeEvent } from "@mui/material/Select";
import { MenuItem, Button, Box } from "@mui/material";
import { useGridApiContext } from "@mui/x-data-grid";
import type { GridRenderEditCellParams } from "@mui/x-data-grid";
import dayjs from "dayjs";
import AddTransacitonModal from "../components/AddTransactionModal.tsx";
import {DeleteTwoTone} from "@mui/icons-material";

function DateEditCell({ id, field, value }: GridRenderEditCellParams) {
  const apiRef = useGridApiContext();
  return (
    <DatePicker
      value={dayjs(value)}
      format="YYYY-MM-DD"
      onChange={(v) => {
        if (v?.isValid())
              apiRef.current.setEditCellValue({ id, field, value: v.format("YYYY-MM-DD") });
      }}
    />
  );
}


function Transactions() {

    const [pending, setPending] = useState<{
      newRow: Transaction;
      oldRow: Transaction;
      resolve: (row: Transaction) => void;
    } | null>(null);

    const [pendingDeleteId, setPendingDeleteId] = useState<number | string | null>(null);
    const [deleteError, setDeleteError] = useState<string | null>(null);


    const [toast, setToast] = useState<{
      open: boolean;
      message: string;
      severity: AlertColor;
    }>({ open: false, message: "", severity: "success" });

    const showToast = (message: string, severity: AlertColor) =>
      setToast({ open: true, message, severity });

    const handleToastClose = (_: unknown, reason?: string) => {
      if (reason === "clickaway") return; // ignore stray clicks elsewhere
      setToast((t) => ({ ...t, open: false }));
    };
    const [transactionDate, setTransactionDate] = useState(dayjs());
    function submit() {
        console.log("Transaction Date: " + transactionDate);
    }
    const [showAddTransaction, setShowAddTransaction] = useState(false);
    const [transactions, setTransactions] = useState<Array<Transaction> | null>(
        null,
    );

    const [transactionType, setTransactionType] = useState("all");
    const [bucketNames, setBucketNames] = useState<string[]>([]);

    const [refreshKey, setRefreshKey] = useState(0);
    useEffect(() => {
        let isMounted = true;
        (async () => {
          const data: Transaction = await apiCall<Transaction>(
              `http://localhost:8080/api/users/test_user/transactions/transactionType/${transactionType}`,
            "GET",
          );
            if (isMounted) {
                setTransactions(data);
            }

          console.log(data);
        })();
        return () => {
          isMounted = false;
        };
  }, [transactionType,  refreshKey]);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      const data: string[] = await apiCall<string[]>(
          `http://localhost:8080/api/users/test_user/buckets/bucketNames`,
        "GET",
      );
      if (isMounted) setBucketNames(data);
      console.log(data);
    })();
    return () => {
      isMounted = false;
    };
  }, [transactions]);


    const columns: GridColDef[] = [
        { field: "id", headerName: "ID", width: 0 },
        { field: "title", headerName: "Title", width: 150, editable: true},
        { field: "amount", headerName: "Amount", width: 100, editable: true, type: "number" },
        { field: "date", headerName: "Date", width: 180, editable: true,
              renderEditCell: (params) => <DateEditCell {...params} />},
        { field: "description", headerName: "Description", width: 300, editable: true},
        { field: "fromBucketName", headerName: "From", width: 150, editable: true, 
            type: "singleSelect", valueOptions: bucketNames},
          { field: "toBucketName", headerName: "To", width: 150, editable: true,
            type: "singleSelect", valueOptions: bucketNames},
        { field: "tags", headerName: "Tags", width: 200 },
        {
          field: "actions",
          type: "actions",
          headerName: "Actions",
          width: 120,
          getActions: ({ id }) => {
            const isEditing = rowModesModel[id]?.mode === GridRowModes.Edit;
            return isEditing
              ? [
                  <GridActionsCellItem icon={<SaveIcon />} label="Save"
                    onClick={() => setRowModesModel({ ...rowModesModel, [id]: { mode: GridRowModes.View } })} />,
                  <GridActionsCellItem icon={<CancelIcon />} label="Cancel"
                    onClick={() => setRowModesModel({ ...rowModesModel, [id]: { mode: GridRowModes.View, ignoreModifications: true } })} />,
                ]
              : [
                  <GridActionsCellItem icon={<EditIcon />} label="Edit"
                      onClick={() => {
                          setRowModesModel({ ...rowModesModel, [id]: { mode: GridRowModes.Edit } });
                      }} />,
                  <GridActionsCellItem icon={<DeleteIcon />} label="Delete"
                      onClick={() => {
                        handleDelete(id)
                      }} />,
                ];
            },
        }
    ];
  const handleSelectChange = (event: SelectChangeEvent) => {
    setTransactionType(event.target.value as string);
  };




    const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({});

    const handleDelete = (id: number | string) => setPendingDeleteId(id);

    const handleConfirmDelete = async () => {
        if (pendingDeleteId === null) return;
        try {
            await apiCall(
                `http://localhost:8080/api/users/test_user/transactions/${pendingDeleteId}`, 
                "DELETE",
            );
            setTransactions((prev) => prev?.filter((t) => t.id !== pendingDeleteId) ?? null);
            setPendingDeleteId(null);
            setRefreshKey((k) => k+1); 
            showToast("Transaction deleted", "success");
        } catch (err) {
            console.error(err);
            setDeleteError("Delete failed, please try again.");
            showToast("Failed to delete transaction", "error");

        }
        setPendingDeleteId(null);
    };

    const handleCancelDelete = () => {
      setPendingDeleteId(null);
      setDeleteError(null);
    };
    const processRowUpdate = (newRow: Transaction, oldRow: Transaction) =>
      new Promise<Transaction>((resolve) => setPending({ newRow, oldRow, resolve }));

    const handleCancel = () => {
        pending?.resolve(pending.oldRow);
    };
    const handleConfirm = async () => {
        if (!pending) return;
        try {
            await apiCall(`http://localhost:8080/api/users/test_user/transactions/${pending.newRow.id}`, "PUT", pending.newRow);
            pending.resolve(pending.newRow);
            setPending(null);
            setRefreshKey((k) => k+1); 
            showToast("Transaction updated!", "success");
        } catch (err){
            console.log("Failed to update row");
            console.log(err);
            pending.resolve(pending.oldRow);
            setPending(null);
            showToast("Failed to update transaction!", "error");
        }
    };


  return (
    <div>
      <h1>Transactions </h1>
      <div>
        <button
          onClick={() => {
            setShowAddTransaction(true);
            console.log("Button clicked");
          }}
        >
          Add Transaction
        </button>
        <Select
          labelId="select-transaction-type-label"
          id="select-transaction-type"
          value={transactionType}
          label="Transaction Type"
          onChange={handleSelectChange}
        >
          <MenuItem value={"all"}>All</MenuItem>
          <MenuItem value={"expenses"}>Expenses</MenuItem>
          <MenuItem value={"bills"}>Bills</MenuItem>
          <MenuItem value={"savings"}>Savings</MenuItem>
          <MenuItem value={"investments"}>Investments</MenuItem>
          <MenuItem value={"income"}>Income</MenuItem>
          <MenuItem value={"loans"}>Loans</MenuItem>
        </Select>
          <AddTransacitonModal
              onSuccess={() => setRefreshKey(k => k+1)}
              closeModal={() => setShowAddTransaction(false)}
              showAddTransaction={showAddTransaction}
          ></AddTransacitonModal>
        <Dialog open={pending !== null} onClose={handleCancel}>
            <DialogTitle>Save changes?</DialogTitle>
            <DialogActions>
            <Button onClick={handleCancel}>Cancel</Button>
            <Button onClick={handleConfirm}>Confirm</Button>
            </DialogActions>
        </Dialog>
        <Dialog open={pendingDeleteId !== null} onClose={handleCancelDelete}>
            <DialogTitle>Delete row?</DialogTitle>
            <DialogActions>
            <Button onClick={handleCancelDelete}>Cancel</Button>
            <Button onClick={handleConfirmDelete}>Confirm</Button>
            </DialogActions>
        </Dialog>
        <Snackbar
          open={toast.open}
          autoHideDuration={5000}
          onClose={handleToastClose}
          anchorOrigin={{ vertical: "top", horizontal: "right" }}
        >
          <Alert onClose={handleToastClose} severity={toast.severity} variant="filled">
            {toast.message}
          </Alert>
        </Snackbar>
        <DataGrid
          rows={transactions??[]}
          columns={columns}
          editMode="row"
          rowModesModel={rowModesModel}
          onRowModesModelChange={setRowModesModel}
          processRowUpdate={processRowUpdate}
          initialState={{
            columns: {
              columnVisibilityModel: {
                id: false,
              },
            },
          }}
        />
      </div>
    </div>
  );
}

export default Transactions;
