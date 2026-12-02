import { useState, useEffect } from "react";
import useEmpExpense from "../../../../../../hooks/unisol/empExpense/useEmpExpense";
import { FaFileInvoice } from "react-icons/fa";
import { useTheme } from "../../../../../../hooks/theme/useTheme";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFnsV3";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import Button from "../../../../../../components/Button";
import LoaderSpinner from "../../../../../../components/LoaderSpinner";
import Pagination from "../../../../../../components/Pagination";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const ExpenseHistory = () => {
  const { fetchExpenseHistory, expHistory, loading } = useEmpExpense();
  const empId = sessionStorage.getItem("empId");
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(today);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [downloading, setDownloading] = useState(false);
  const [pdfPending, setPdfPending] = useState(null);

  const expenses = expHistory?.totalExpenseHistory || [];

  /* ---------- 1. Main data fetch ---------- */
  useEffect(() => {
    if (!selectedDate || !empId) return;
    const monthWord = selectedDate.toLocaleString("en-US", { month: "long" });
    const year = selectedDate.getFullYear();
    fetchExpenseHistory(empId, monthWord, year, page, limit);
  }, [empId, selectedDate, page, limit]);

  /* ---------- 2. PDF pipeline (fetch-all → generate) ---------- */
  useEffect(() => {
    if (!pdfPending) return;
    if (loading) return;                 // still fetching
    if (!expenses.length) {
      setPdfPending(null);
      setDownloading(false);
      return;
    }

    try {
      generatePDF(
        expenses,
        pdfPending.month,
        pdfPending.year,
        expHistory?.totalExpense ?? pdfPending.totalExpense
      );
    } catch (err) {
      console.error("PDF generation failed:", err);
      alert("Failed to generate PDF. Please try again.");
    } finally {
      const restore = pdfPending.restore;
      setPdfPending(null);
      setDownloading(false);
      // Defer restore so the download has already been triggered
      setTimeout(() => {
        setLimit(restore.limit);
        setPage(restore.page);
      }, 150);
    }
  }, [pdfPending, loading, expenses]);

  /* ---------- 3. Handlers ---------- */
  const handleDateChange = (newValue) => {
    if (!newValue) return;
    setSelectedDate(newValue);
    setPage(1);
  };
  const onPageChange = (newPage) => setPage(newPage);
  const onItemsPerPageChange = (newLimit) => {
    setLimit(newLimit);
    setPage(1);
  };

  /* ---------- 4. Formatters / sanitizers ---------- */
  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const [year, month, day] = dateString.split("T")[0].split("-");
    return `${day}/${month}/${year}`;
  };

  // Replace characters Helvetica (built-in jsPDF font) cannot render
  const sanitize = (text) => {
    if (text === null || text === undefined) return "";
    return String(text)
      .replace(/₹/g, "Rs. ")
      .replace(/→/g, "->")
      .replace(/←/g, "<-")
      .replace(/✓/g, "v")
      .replace(/✗/g, "x")
      .replace(/\u00A0/g, " ");   // nbsp
  };

  const buildCategoryText = (category) => {
    if (!category?.name) return "-";
    const parts = [sanitize(category.name)];

    if (category.name === "Food") {
      if (category.mealType) parts.push(sanitize(category.mealType));
      if (category.place) parts.push(sanitize(category.place));
      if (category.attendees) parts.push(`Attendees: ${sanitize(category.attendees)}`);
    } else if (category.name === "Travel") {
      if (category.modeOfTransport) parts.push(sanitize(category.modeOfTransport));
      if (category.placeVisited) parts.push(sanitize(category.placeVisited));
      if (category.departure && category.destination) {
        parts.push(`${sanitize(category.departure)} -> ${sanitize(category.destination)}`);
      } else if (category.destination) {
        parts.push(sanitize(category.destination));
      }
      if (category.travelDate) parts.push(`Date: ${formatDate(category.travelDate)}`);
    }

    return parts.join(" | ");
  };

  const buildAmountText = (amount) => {
    if (!amount) return "-";
    const total = amount.total ?? 0;
    const cash = amount.cash ?? 0;
    const online = amount.online ?? 0;
    return `Rs. ${total}\nCash: Rs. ${cash}\nOnline: Rs. ${online}`;
  };

  /* ---------- 5. PDF generator (pure vector — no canvas) ---------- */
  const generatePDF = (rows, month, year, totalExpense) => {
    const pdf = new jsPDF("l", "mm", "a4"); // LANDSCAPE A4 = 297mm wide
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const body = rows.map((expense, index) => [
      String((page - 1) * limit + index + 1),
      formatDate(expense?.date),
      buildCategoryText(expense?.category),
      sanitize(expense?.city || "-"),
      buildAmountText(expense?.amount),
      sanitize(expense?.remark || "-"),
    ]);

    autoTable(pdf, {
      head: [["Sr.", "Date", "Expense Type", "City", "Amount", "Remark"]],
      body,
      startY: 24,
      margin: { top: 24, left: 10, right: 10, bottom: 16 },
      styles: {
        font: "helvetica",
        fontSize: 8,
        cellPadding: 2,
        valign: "top",
        overflow: "linebreak",
        textColor: [55, 65, 81],
        lineColor: [229, 231, 235],
        lineWidth: 0.1,
      },
      headStyles: {
        font: "helvetica",
        fillColor: [241, 245, 249],
        textColor: [45, 58, 74],
        fontStyle: "bold",
        fontSize: 9,
        halign: "left",
      },
      alternateRowStyles: { fillColor: [250, 250, 251] },
      columnStyles: {
        0: { cellWidth: 12, halign: "center" },
        1: { cellWidth: 24 },
        2: { cellWidth: 95 },      // "Travel • Auto • JJ Hospital • DMER" fits
        3: { cellWidth: 28 },
        4: { cellWidth: 46 },      // "Online: Rs. 1110" fits on one line
        5: { cellWidth: "auto" },
      },
      rowPageBreak: "avoid",       // ⬅ never split a row across pages
      didDrawPage: (data) => {
        pdf.setPage(data.pageNumber);   // ⬅ pin to current page

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(14);
        pdf.setTextColor(45, 58, 74);
        pdf.text("Approved Expense History", 10, 12);

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(9);
        pdf.setTextColor(120);
        pdf.text(`${month} ${year}`, 10, 17);

        pdf.setFontSize(10);
        pdf.setTextColor(45, 58, 74);
        pdf.text(
          `Total: Rs. ${totalExpense ?? 0}`,
          pageWidth - 10,
          12,
          { align: "right" }
        );

        pdf.setDrawColor(229, 231, 235);
        pdf.setLineWidth(0.3);
        pdf.line(10, 19, pageWidth - 10, 19);
      },
    });

    /* Page numbers — added AFTER AutoTable so total is known */
    const pageCount = pdf.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      pdf.setPage(i);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8);
      pdf.setTextColor(140);
      pdf.text(
        `Page ${i} of ${pageCount}`,
        pageWidth / 2,
        pageHeight - 6,
        { align: "center" }
      );
    }

    pdf.save(`Expense_History_${month}_${year}.pdf`);
  };

  /* ---------- 6. Download click handler ---------- */
  const downloadAsPDF = () => {
    if (!expenses.length) {
      alert("No expense records to download.");
      return;
    }
    if (downloading) return;         // guard against double-click

    const totalRecords = expHistory?.pagination?.totalRecords ?? expenses.length;

    if (totalRecords > expenses.length) {
      // Some records are on other pages — fetch everything first
      const monthWord = selectedDate.toLocaleString("en-US", { month: "long" });
      const year = selectedDate.getFullYear();

      setDownloading(true);
      setPdfPending({
        month: monthWord,
        year,
        totalExpense: expHistory?.totalExpense ?? 0,
        restore: { limit, page },
      });
      setLimit(Math.max(totalRecords + 5, 500));
      setPage(1);
    } else {
      // All records already loaded — generate immediately
      const monthWord = selectedDate.toLocaleString("en-US", { month: "long" });
      const year = selectedDate.getFullYear();
      setDownloading(true);
      try {
        generatePDF(expenses, monthWord, year, expHistory?.totalExpense ?? 0);
      } catch (err) {
        console.error("PDF generation failed:", err);
        alert("Failed to generate PDF. Please try again.");
      } finally {
        setDownloading(false);
      }
    }
  };

  /* ---------- 7. UI render helpers (unchanged) ---------- */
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
          <div className="text-xs text-gray-500 mt-0.5">{details.join(" • ")}</div>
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

  /* ---------- 8. JSX (identical to your original, except button) ---------- */
  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      {/* Header */}
      <div
        className="w-full py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-4 sm:px-6"
        style={{ backgroundColor: theme.secondaryColor }}
      >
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
          <Button
            variant={1}
            text={downloading ? "Generating…" : "Download Report"}
            onClick={downloadAsPDF}
            disabled={downloading}
            className="w-full sm:w-auto"
          />
        </div>
      </div>

      {/* Total Expense Summary */}
      {!loading && expHistory?.totalExpense !== undefined && (
        <div className="px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-gray-200 bg-gray-50">
          <span className="text-sm sm:text-base text-gray-600">
            {expHistory?.filterMonth && expHistory?.filterYear
              ? `Expenses for ${new Date(
                  expHistory.filterYear,
                  expHistory.filterMonth - 1
                ).toLocaleString("en-US", { month: "long" })} ${expHistory.filterYear}`
              : "Total Expenses"}
          </span>
          <span
            className="text-base sm:text-lg font-bold"
            style={{ color: theme.primaryColor }}
          >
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
                    <span className="text-xs text-gray-400">
                      {formatDate(expense?.date)}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div>
                      <span className="text-xs text-gray-500">Type</span>
                      <div className="mt-0.5">
                        {renderCategoryDetails(expense?.category)}
                      </div>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500">City</span>
                      <div className="mt-0.5 text-gray-700">
                        {expense?.city || "-"}
                      </div>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500">Amount</span>
                      <div className="mt-0.5">{renderAmount(expense?.amount)}</div>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500">Remark</span>
                      <div className="mt-0.5 text-gray-700">
                        {expense?.remark || "-"}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden sm:block overflow-x-auto">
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
            <p className="text-gray-500 font-medium">
              No expense records found for this month.
            </p>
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