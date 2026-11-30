import { useRef, useState } from "react";
import useEmpExpense from "../../../../../../hooks/unisol/empExpense/useEmpExpense";
import { useEffect } from "react";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import {
  FaCheckCircle,
  FaTimesCircle,
  FaRegClock,
  FaFileInvoice,
} from "react-icons/fa";
import { useTheme } from "../../../../../../hooks/theme/useTheme";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFnsV3";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import Button from "../../../../../../components/Button";
import LoaderSpinner from "../../../../../../components/LoaderSpinner";
import Pagination from "../../../../../../components/Pagination";
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const ExpenseHistory = () => {
  const { fetchExpenseHistory, expHistory, loading } = useEmpExpense();
  const empId = sessionStorage.getItem("empId");
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(today);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const tableRef = useRef(null)

  useEffect(() => {
    if (!selectedDate || !empId) return;

    const monthWord = selectedDate.toLocaleString("en-US", { month: "long" });
    const year = selectedDate.getFullYear();

    fetchExpenseHistory(empId, monthWord, year, page, limit);
  }, [empId, selectedDate, page, limit]);

  const handleDateChange = (newValue) => {
    if (!newValue) return;
    setSelectedDate(newValue);
    setPage(1);
  };

  const onPageChange = (newPage) => {
    setPage(newPage);
  };

  const onItemsPerPageChange = (newLimit) => {
    setLimit(newLimit);
    setPage(1);
  };

  const downloadAsPDF = async () => {
    const input = tableRef.current;
    if (!input) return;

    try {
      const canvas = await html2canvas(input, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
        logging: false,
        width: input.scrollWidth,
        height: input.scrollHeight,
      });

      const imgData = canvas.toDataURL('image/png', 1.0);
      const pdf = new jsPDF('p', 'mm', 'a4');

      const margin = 15;
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      const contentWidth = pdfWidth - 2 * margin;
      const contentHeight = (canvas.height * contentWidth) / canvas.width;

      pdf.setFillColor(255, 255, 255);
      pdf.rect(0, 0, pdfWidth, pdfHeight, 'F');

      pdf.addImage(imgData, 'PNG', margin, margin, contentWidth, contentHeight);

      const month = selectedDate.toLocaleString('en-US', { month: 'long' });
      const year = selectedDate.getFullYear();
      pdf.save(`Expense_History_${month}_${year}.pdf`);

    } catch (error) {
      console.error("PDF generation failed:", error);
      alert("Failed to generate PDF. Please try again.");
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const [year, month, day] = dateString.split("T")[0].split("-");
    return `${day}/${month}/${year}`;
  };

  // Build category details based on expense type
  const renderCategoryDetails = (category) => {
    if (!category?.name) return "-";
    const details = [];

    if (category.name === "Food") {
      if (category.mealType) details.push(category.mealType);
      if (category.place) details.push(category.place);
      if (category.attendees) details.push(`Attendees: ${category.attendees}`);
    } else if (category.name === "Travel") {
      if (category.modeOfTransport) details.push(category.modeOfTransport);
      if (category.placeVisited) details.push(category.placeVisited);
      if (category.departure && category.destination) {
        details.push(`${category.departure} → ${category.destination}`);
      } else if (category.destination) {
        details.push(category.destination);
      }
      if (category.travelDate) details.push(`Date: ${formatDate(category.travelDate)}`);
    }

    return (
      <div>
        <span className="font-medium text-gray-800">{category.name}</span>
        {details.length > 0 && (
          <div className="text-xs text-gray-500 mt-0.5">
            {details.join(" • ")}
          </div>
        )}
      </div>
    );
  };

  const renderAmount = (amount) => {
    if (!amount) return "-";
    return (
      <div>
        <span className="font-semibold text-gray-800">₹{amount.total ?? 0}</span>
        <div className="text-xs text-gray-500 mt-0.5">
          Cash: ₹{amount.cash ?? 0} • Online: ₹{amount.online ?? 0}
        </div>
      </div>
    );
  };

  const { theme } = useTheme();
  const expenses = expHistory?.totalExpenseHistory || [];

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      {/* Header */}
      <div className="w-full py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-4 sm:px-6" style={{ backgroundColor: theme.secondaryColor }}>
        <h2 className="font-bold text-lg sm:text-xl text-[#2d3a4a] flex items-center gap-2">
          <FaFileInvoice className="text-[#2d3a4a]" />
          Approved Expense History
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
          <Button variant={1} text="Download Report" onClick={() => downloadAsPDF()} className="w-full sm:w-auto" />
        </div>
      </div>

      {/* Total Expense Summary */}
      {!loading && expHistory?.totalExpense !== undefined && (
        <div className="px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-gray-200 bg-gray-50">
          <span className="text-sm sm:text-base text-gray-600">
            {expHistory?.filterMonth && expHistory?.filterYear
              ? `Expenses for ${new Date(expHistory.filterYear, expHistory.filterMonth - 1).toLocaleString("en-US", { month: "long" })} ${expHistory.filterYear}`
              : "Total Expenses"}
          </span>
          <span className="text-base sm:text-lg font-bold" style={{ color: theme.primaryColor }}>
            Total: ₹{expHistory?.totalExpense ?? 0}
          </span>
        </div>
      )}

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
                  key={expense?.id || index}
                  className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-medium text-gray-500">
                      #{(page - 1) * limit + index + 1}
                    </span>
                    <span className="text-xs text-gray-400">{formatDate(expense?.date)}</span>
                  </div>
                  <div className="space-y-2">
                    <div>
                      <span className="text-xs text-gray-500">Type</span>
                      <div className="mt-0.5">{renderCategoryDetails(expense?.category)}</div>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500">City</span>
                      <div className="mt-0.5 text-gray-700">{expense?.city || "-"}</div>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500">Amount</span>
                      <div className="mt-0.5">{renderAmount(expense?.amount)}</div>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500">Remark</span>
                      <div className="mt-0.5 text-gray-700">{expense?.remark || "-"}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden sm:block overflow-x-auto" ref={tableRef}>
              <table className="w-full">
                <thead className="bg-gray-100">
                  <tr className="font-semibold text-gray-700 border-b border-gray-200">
                    <th className="px-4 py-3 text-left">Sr. No.</th>
                    <th className="px-4 py-3 text-left">Date</th>
                    <th className="px-4 py-3 text-left">Expense Type</th>
                    <th className="px-4 py-3 text-left">City</th>
                    <th className="px-4 py-3 text-left">Amount</th>
                    <th className="px-4 py-3 text-left">Remark</th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.map((expense, index) => (
                    <tr
                      key={expense?.id || index}
                      className="bg-white hover:bg-blue-50 transition-colors border-b border-gray-100"
                    >
                      <td className="px-4 py-3 font-medium text-gray-700">
                        {(page - 1) * limit + index + 1}
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-700">
                        {formatDate(expense?.date)}
                      </td>
                      <td className="px-4 py-3 text-gray-700">
                        {renderCategoryDetails(expense?.category)}
                      </td>
                      <td className="px-4 py-3 text-gray-700">
                        {expense?.city || "-"}
                      </td>
                      <td className="px-4 py-3 text-gray-700">
                        {renderAmount(expense?.amount)}
                      </td>
                      <td className="px-4 py-3 text-gray-700">
                        {expense?.remark || "-"}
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
            <p className="text-gray-500 font-medium">No expense records found for this month.</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {!loading && expenses.length > 0 && (
        <div className="px-4 sm:px-6 py-4 border-t border-gray-200">
          <Pagination
            currentPage={expHistory?.pagination?.currentPage}
            totalPages={expHistory?.pagination?.totalPages}
            totalItems={expHistory?.pagination?.totalRecords}
            itemsPerPage={limit}
            onPageChange={onPageChange}
            onItemsPerPageChange={onItemsPerPageChange}
            showRowPerPage={true}
          />
        </div>
      )}
    </div>
  );
};

export default ExpenseHistory;