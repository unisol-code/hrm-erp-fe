import React, { useEffect, useState } from "react";
import FilterExpense from "../../../../../../components/Dialogs/expense/FilterExpense";
import ExpenseDetails from "../../../../../../components/Dialogs/expense/ExpenseDetails";
import useEmpExpense from "../../../../../../hooks/unisol/empExpense/useEmpExpense";
import {
  FaCheckCircle,
  FaTimesCircle,
  FaRegClock,
  FaFileInvoice,
  FaEdit,
} from "react-icons/fa";
import LoaderSpinner from "../../../../../../components/LoaderSpinner";
import Button from "../../../../../../components/Button";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFnsV3";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { useTheme } from "../../../../../../hooks/theme/useTheme";
import Pagination from "../../../../../../components/Pagination";
import { Eye } from "lucide-react";
import EditExpense from "../../../../../../components/Dialogs/expense/EditExpense";
import { MdDelete } from "react-icons/md";

const ViewStatus = () => {
  const [viewExpenseDetail, setViewExpenseDetail] = useState(false);
  const [editExpenseDetail, setEditExpenseDetail] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [filterStatus, setFilterStatus] = useState([]);
  const { fetchExpenseStatus, expStatus, loading, updateExpense,
    deleteExpense } = useEmpExpense();

  const empId = sessionStorage.getItem("empId");

  console.log("expStatus", expStatus);

  const getStatusIcon = (status) => {
    switch (status) {
      case "approved":
        return <FaCheckCircle className="inline mr-1 text-green-500" />;
      case "rejected":
        return <FaTimesCircle className="inline mr-1 text-red-500" />;
      default:
        return <FaRegClock className="inline mr-1 text-yellow-500" />;
    }
  };

  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(today);
  const [monthYear, setMonthYear] = useState({
    month: today.getMonth(),
    year: today.getFullYear(),
  });
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const { theme } = useTheme();

  const onPageChange = (newPage) => {
    setPage(newPage);
  };

  const onItemsPerPageChange = (newLimit) => {
    setLimit(newLimit);
    setPage(1);
  };

  useEffect(() => {
    if (!monthYear || !empId) return;

    const date = new Date(monthYear.year, monthYear.month);
    const monthWord = date.toLocaleString("en-US", { month: "long" });

    fetchExpenseStatus(empId, monthWord, monthYear.year, filterStatus, page, limit);
  }, [empId, monthYear, filterStatus, page, limit]);

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const [year, month, day] = dateString.split("T")[0].split("-");
    return `${day}/${month}/${year}`;
  };

  const handleDateChange = (newValue) => {
    if (!newValue) return;
    setMonthYear({
      month: newValue.getMonth(),
      year: newValue.getFullYear(),
    });
    setSelectedDate(newValue);
    setFilterStatus([]);
    setPage(1);
  };

  const handleFilterChange = (statuses) => {
    setFilterStatus(statuses);
    setPage(1);
  };

  const refreshExpenseStatus = () => {
    const date = new Date(monthYear.year, monthYear.month);
    const monthWord = date.toLocaleString("en-US", { month: "long" });

    fetchExpenseStatus(
      empId,
      monthWord,
      monthYear.year,
      filterStatus,
      page,
      limit
    );
  };

  const handleDeleteClick = async (expenseId) => {
    const date = new Date(monthYear.year, monthYear.month);
    const monthWord = date.toLocaleString("en-US", { month: "long" });
    await deleteExpense(expenseId);
    fetchExpenseStatus(empId, monthWord, monthYear.year, filterStatus, page, limit);
  };

  const expenses = expStatus?.data || [];

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      {/* Header */}
      <div className="w-full py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-4 sm:px-6" style={{ backgroundColor: theme.secondaryColor }}>
        <h2 className="font-bold text-lg sm:text-xl text-[#2d3a4a] flex items-center gap-2">
          <FaFileInvoice className="text-[#2d3a4a]" />
          Expense Submission Status
        </h2>
        <div className="w-full sm:w-auto flex flex-col sm:flex-row items-start sm:items-center justify-center sm:justify-end gap-3">
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <DatePicker
              label="Month"
              openTo="month"
              maxDate={today}
              views={["year", "month"]}
              value={selectedDate}
              onChange={handleDateChange}
              slotProps={{
                textField: {
                  className: "w-full sm:w-[200px] bg-white rounded-lg shadow-sm",
                  size: "small",
                  sx: {
                    "& .MuiInputLabel-root": {
                      fontSize: "0.85rem",
                      color: "#374151",
                    },
                  },
                },
              }}
            />
          </LocalizationProvider>
          <FilterExpense selectedFilters={filterStatus} onFilterChange={handleFilterChange} className="w-full sm:w-auto" />
        </div>
      </div>

      {/* Content */}
      <div className="p-4 sm:p-6 pb-0">
        {loading ? (
          <div className="flex items-center justify-center min-h-[300px]">
            <LoaderSpinner />
          </div>
        ) : expenses.length > 0 ? (
          <>
            {/* Mobile Card View */}
            <div className="block sm:hidden space-y-3">
              {expenses.map((expense, index) => (
                <div
                  key={expense?._id || index}
                  className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-medium text-gray-500">
                      #{(page - 1) * limit + index + 1}
                    </span>
                    <span className="text-xs text-gray-400">{formatDate(expense.date)}</span>
                  </div>
                  <div className="space-y-2">
                    <div>
                      <span className="text-xs text-gray-500">Type</span>
                      <div className="mt-0.5 font-medium text-gray-800">{expense.expenseCategory || "-"}</div>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500">City</span>
                      <div className="mt-0.5 text-gray-700">{expense?.city || "-"}</div>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500">Amount</span>
                      <div className="mt-0.5 font-semibold text-gray-800">₹{Number(expense.amount).toFixed(2)}</div>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500">Status</span>
                      <div className="mt-0.5 flex items-center gap-2">
                        <span
                          className={`inline-flex items-center justify-center px-2 py-1 rounded-full text-xs font-semibold
                            ${expense.status === "approved"
                                ? "bg-green-100 text-green-700"
                                : expense.status === "rejected"
                                  ? "bg-red-100 text-red-700"
                                  : "bg-yellow-100 text-yellow-700"
                              }
                          `}
                        >
                          {getStatusIcon(expense.status)}
                          {expense.status.charAt(0).toUpperCase() + expense.status.slice(1)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100">
                    <button
                      onClick={() => {
                        setViewExpenseDetail(true);
                        setSelectedId(index);
                      }}
                      className="p-2 rounded-full hover:bg-yellow-100 hover:scale-105 transition-all duration-200"
                      style={{ color: theme.primaryColor }}
                    >
                      <Eye size={18} />
                    </button>
                    <button
                      onClick={() => {
                        if (expense.isEditable) {
                          setEditExpenseDetail(true);
                          setSelectedId(index);
                        }
                      }}
                      className={`p-2 rounded-full transition-all duration-200 ${expense.isEditable
                        ? "hover:bg-blue-100 hover:scale-105 cursor-pointer"
                        : "opacity-50 cursor-not-allowed"
                        }`}
                      style={{ color: expense.isEditable ? theme.primaryColor : "#9CA3AF" }}
                      disabled={!expense.isEditable}
                    >
                      <FaEdit size={18} />
                    </button>
                    <button
                      onClick={() => {
                        if (expense.isDeletable) {
                          handleDeleteClick(expense._id);
                        }
                      }}
                      className={`p-2 rounded-full transition-all duration-200 ${expense.isDeletable
                        ? "hover:bg-red-100 hover:scale-105 cursor-pointer"
                        : "opacity-50 cursor-not-allowed"
                        }`}
                      style={{ color: expense.isDeletable ? theme.primaryColor : "#9CA3AF" }}
                      disabled={!expense.isDeletable}
                    >
                      <MdDelete size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full table-fixed border-collapse">
                <thead>
                  <tr className="font-semibold text-gray-600 h-[40px] sticky top-0 z-20 bg-white border-b-2 border-gray-300 shadow-[0_2px_4px_-2px_rgba(0,0,0,0.08)]">
                    <th className="px-4 py-3 text-left w-[5%]">Sr. No.</th>
                    <th className="px-4 py-3 text-left w-[15%]">Date</th>
                    <th className="px-4 py-3 text-left w-[15%]">Expense Type</th>
                    <th className="px-4 py-3 text-left w-[15%]">City</th>
                    <th className="px-4 py-3 text-left w-[15%]">Amount</th>
                    <th className="px-4 py-3 text-center w-[15%]">Status</th>
                    <th className="px-4 py-3 text-center w-[15%]">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.map((expense, index) => (
                    <tr
                      key={expense?._id || index}
                      className="bg-white hover:bg-blue-50 transition-colors h-14 border-b border-gray-100 last:border-b-0"
                    >
                      {/* Sr. No */}
                      <td className="px-4 py-3 font-medium text-gray-700 text-left">
                        {(page - 1) * limit + index + 1}
                      </td>

                      {/* Date */}
                      <td className="px-4 py-3 font-medium text-gray-700 text-left">
                        {formatDate(expense.date) || "-"}
                      </td>

                      {/* Expense Type */}
                      <td className="px-4 py-3 text-gray-700 text-left truncate">
                        {expense.expenseCategory || "-"}
                      </td>
                      <td className="px-4 py-3 text-gray-700 text-left truncate">
                        {expense?.city || "-"}
                      </td>
                      {/* Amount */}
                      <td className="px-4 py-3 text-gray-700 text-left">
                        ₹{Number(expense.amount).toFixed(2)}
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-flex items-center justify-center px-2 py-1 rounded-full text-xs font-semibold
                            ${expense.status === "approved"
                                ? "bg-green-100 text-green-700"
                                : expense.status === "rejected"
                                  ? "bg-red-100 text-red-700"
                                  : "bg-yellow-100 text-yellow-700"
                              }
                          `}
                        >
                          {getStatusIcon(expense.status)}
                          {expense.status.charAt(0).toUpperCase() + expense.status.slice(1)}
                        </span>
                      </td>

                      {/* Action */}
                      <td className="px-4 py-3 flex justify-center items-center gap-2 relative">
                        <button
                          onClick={() => {
                            setViewExpenseDetail(true);
                            setSelectedId(index);
                          }}
                          className="p-2 rounded-full hover:bg-yellow-100 hover:scale-105 transition-all duration-200 group relative"
                          style={{ color: theme.primaryColor }}
                        >
                          <Eye size={18} />
                          <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                            View
                          </span>
                        </button>

                        {/* Edit Button */}
                        <div className="relative group">
                          <button
                            onClick={() => {
                              if (expense.isEditable) {
                                setEditExpenseDetail(true);
                                setSelectedId(index);
                              }
                            }}
                            className={`p-2 rounded-full transition-all duration-200 ${expense.isEditable
                              ? "hover:bg-blue-100 hover:scale-105 cursor-pointer"
                              : "opacity-50 cursor-not-allowed"
                              }`}
                            style={{ color: expense.isEditable ? theme.primaryColor : "#9CA3AF" }}
                            disabled={!expense.isEditable}
                          >
                            <FaEdit size={18} />
                          </button>
                          <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                            {expense.isEditable ? "Edit" : "No permission"}
                          </span>
                        </div>

                        {/* Delete Button */}
                        <div className="relative group">
                          <button
                            onClick={() => {
                              if (expense.isDeletable) {
                                handleDeleteClick(expense._id);
                              }
                            }}
                            className={`p-2 rounded-full transition-all duration-200 ${expense.isDeletable
                              ? "hover:bg-red-100 hover:scale-105 cursor-pointer"
                              : "opacity-50 cursor-not-allowed"
                              }`}
                            style={{ color: expense.isDeletable ? theme.primaryColor : "#9CA3AF" }}
                            disabled={!expense.isDeletable}
                          >
                            <MdDelete size={18} />
                          </button>
                          <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                            {expense.isDeletable ? "Delete" : "No permission"}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="py-12 w-full flex flex-col items-center justify-center text-center">
            <FaFileInvoice className="text-gray-300 text-4xl mb-3" />
            <p className="text-gray-500 font-medium">No expense records found for the selected period.</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {!loading && expenses.length > 0 && (
        <div className="px-4 sm:px-6 py-4 border-t border-gray-200">
          <Pagination
            currentPage={expStatus?.pagination?.currentPage}
            totalPages={expStatus?.pagination?.totalPages}
            totalItems={expStatus?.pagination?.totalRecords}
            itemsPerPage={limit}
            onPageChange={onPageChange}
            onItemsPerPageChange={onItemsPerPageChange}
          />
        </div>
      )}

      {/* Dialogs */}
      {viewExpenseDetail && selectedId !== null && expenses[selectedId] && (
        <ExpenseDetails
          openDialog={viewExpenseDetail}
          onClose={() => {
            setViewExpenseDetail(false);
            setSelectedId(null);
          }}
          expense={expenses[selectedId]}
          loading={loading}
        />
      )}
      {editExpenseDetail && selectedId !== null && expenses[selectedId] && (
        <EditExpense
          openDialog={editExpenseDetail}
          onClose={() => {
            setEditExpenseDetail(false);
            setSelectedId(null);
          }}
          expense={expenses[selectedId]}
          onUpdated={refreshExpenseStatus}
          loading={loading}
        />
      )}
    </div>
  );
};

export default ViewStatus;