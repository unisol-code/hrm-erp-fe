import { useEffect, useRef, useState } from "react";
import { Calendar, dateFnsLocalizer } from "react-big-calendar";
import { format, parse, startOfWeek, getDay } from "date-fns";
import { enGB } from "date-fns/locale";
import Tooltip from "@mui/material/Tooltip";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import useEmpExpense from "../../../../../hooks/unisol/empExpense/useEmpExpense";
import { useTheme } from "../../../../../hooks/theme/useTheme";
import LoaderSpinner from "../../../../../components/LoaderSpinner";
import "react-big-calendar/lib/css/react-big-calendar.css";

// Setup localizer
const locales = { "en-GB": enGB };
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 1 }),
  getDay,
  locales,
});

// ---------- helpers ----------

// "2026-12-01" -> local Date (avoids UTC-midnight day shift from new Date(str))
const parseExpenseDate = (value) => {
  if (!value) return new Date(NaN);
  if (value instanceof Date) return value;
  const match = String(value).slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (match) return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return new Date(value);
};

const toDayKey = (value) => {
  const d = value instanceof Date ? value : parseExpenseDate(value);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const formatAmount = (amount) => {
  const num = Number(amount);
  return Number.isNaN(num) ? amount ?? "—" : num.toLocaleString("en-IN");
};

const formatDateLong = (value) => {
  const d = value instanceof Date ? value : parseExpenseDate(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const capitalize = (v) =>
  v ? String(v).charAt(0).toUpperCase() + String(v).slice(1) : "—";

const STATUS_STYLES = {
  approved: "bg-green-100 text-green-700",
  pending: "bg-amber-100 text-amber-700",
  rejected: "bg-red-100 text-red-700",
  declined: "bg-red-100 text-red-700",
  paid: "bg-green-100 text-green-700",
};

const StatusBadge = ({ status }) => {
  if (!status) return null;
  const key = String(status).toLowerCase();
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
        STATUS_STYLES[key] || "bg-gray-100 text-gray-700"
      }`}
    >
      {capitalize(status)}
    </span>
  );
};

// ---------- expense detail pieces ----------

const DetailRow = ({ label, children }) => (
  <div className="flex items-start justify-between gap-4 border-b border-gray-100 py-2 last:border-b-0 last:pb-0">
    <span className="shrink-0 text-sm text-gray-500">{label}</span>
    <span className="text-right text-sm font-medium text-gray-800 break-words">
      {children}
    </span>
  </div>
);

// All API fields of one expense; fields absent in the API response are skipped.
const ExpenseDetails = ({ expense }) => {
  if (!expense) return null;
  return (
    <div>
      <DetailRow label="Date">{formatDateLong(expense.date || expense.start)}</DetailRow>
      <DetailRow label="Category">{expense.expenseCategory || "—"}</DetailRow>
      <DetailRow label="Amount">₹{formatAmount(expense.amount)}</DetailRow>
      {expense.status ? (
        <DetailRow label="Status">
          <StatusBadge status={expense.status} />
        </DetailRow>
      ) : null}
      {expense.hrApprovalStatus ? (
        <DetailRow label="HR Approval">
          <StatusBadge status={expense.hrApprovalStatus} />
        </DetailRow>
      ) : null}
      {expense.department ? (
        <DetailRow label="Department">{expense.department}</DetailRow>
      ) : null}
      {expense.city ? <DetailRow label="City">{expense.city}</DetailRow> : null}
      {"remark" in expense ? (
        <DetailRow label="Remark">
          {expense.remark?.trim() ? (
            expense.remark
          ) : (
            <span className="italic text-gray-400">No remark</span>
          )}
        </DetailRow>
      ) : null}
      {expense.isEditable !== undefined ? (
        <DetailRow label="Editable">{expense.isEditable ? "Yes" : "No"}</DetailRow>
      ) : null}
      {expense.isDeletable !== undefined ? (
        <DetailRow label="Deletable">{expense.isDeletable ? "Yes" : "No"}</DetailRow>
      ) : null}
    </div>
  );
};

// Hover preview content (MUI Tooltip renders in a portal, so RBC's
// overflow:hidden cells cannot clip it).
const ExpenseTooltipContent = ({ expense }) => (
  <div className="min-w-[180px] max-w-[280px]">
    <div className="flex items-baseline justify-between gap-3">
      <span className="text-sm font-bold">{expense.expenseCategory || "Expense"}</span>
      <span className="text-sm font-bold">₹{formatAmount(expense.amount)}</span>
    </div>
    <div className="mt-1 space-y-0.5 text-xs opacity-90">
      <div>{formatDateLong(expense.date)}</div>
      {expense.department || expense.city ? (
        <div>{[expense.department, expense.city].filter(Boolean).join(" • ")}</div>
      ) : null}
      {expense.status ? <div>Status: {capitalize(expense.status)}</div> : null}
      {expense.remark?.trim() ? <div>Remark: {expense.remark}</div> : null}
    </div>
    <div className="mt-1.5 text-[11px] italic opacity-70">Click to view full details</div>
  </div>
);

// Compact pill shown inside the (narrow) date cell. Defined outside the
// parent so it is not remounted on every render.
const CompactEvent = ({ event }) => {
  const expense = event.resource || {};
  return (
    <Tooltip
      title={<ExpenseTooltipContent expense={expense} />}
      placement="top"
      arrow
      enterDelay={250}
      enterNextDelay={100}
      sx={{ maxWidth: { xs: 260, sm: 320 } }}
    >
      <span className="block truncate cursor-pointer">
        {expense.expenseCategory || event.title} - ₹{formatAmount(expense.amount)}
      </span>
    </Tooltip>
  );
};

// Single dialog reused for: clicked expense pill, and clicked date cell
// (lists every expense of that day with the day total).
const ExpenseDetailsDialog = ({ expense, day, accent, onClose }) => {
  const open = Boolean(expense) || Boolean(day);
  const dayItems = day?.items || [];
  const dayTotal = dayItems.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 2 }}>
        <span>
          {expense
            ? expense.expenseCategory || "Expense Details"
            : `Expenses on ${formatDateLong(day?.date)}`}
          {expense ? (
            <span className="mt-0.5 block text-sm font-normal text-gray-500">
              {formatDateLong(expense.date)} • ₹{formatAmount(expense.amount)}
            </span>
          ) : dayItems.length > 0 ? (
            <span className="mt-0.5 block text-sm font-normal text-gray-500">
              {dayItems.length} expense{dayItems.length !== 1 ? "s" : ""} • Total: ₹
              {formatAmount(dayTotal)}
            </span>
          ) : null}
        </span>
        <IconButton onClick={onClose} size="small" aria-label="Close" sx={{ mt: -0.5 }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {expense ? (
          <ExpenseDetails expense={expense} />
        ) : dayItems.length > 0 ? (
          <div className="space-y-4">
            {dayItems.map((item, idx) => (
              <div key={item._id || idx} className="rounded-xl border border-gray-200 p-3 sm:p-4">
                <div className="mb-1 flex items-center justify-between gap-3">
                  <span className="font-semibold text-gray-800">
                    {item.expenseCategory || "Expense"}
                  </span>
                  <span className="flex items-center gap-2">
                    {item.status ? <StatusBadge status={item.status} /> : null}
                    <span className="font-bold text-gray-900">₹{formatAmount(item.amount)}</span>
                  </span>
                </div>
                <ExpenseDetails expense={item} />
              </div>
            ))}
            <div className="flex items-center justify-between rounded-xl bg-gray-50 px-4 py-3">
              <span className="text-sm font-semibold text-gray-600">Day Total</span>
              <span className="text-base font-bold text-gray-900">
                ₹{formatAmount(dayTotal)}
              </span>
            </div>
          </div>
        ) : (
          <p className="py-2 text-sm text-gray-500">
            No expenses recorded for {formatDateLong(day?.date)}.
          </p>
        )}
      </DialogContent>

      <DialogActions>
        <Button
          onClick={onClose}
          variant="contained"
          sx={{ backgroundColor: accent, "&:hover": { backgroundColor: accent }, textTransform: "none" }}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// ---------- calendar ----------

const ExpenseCalendar = () => {
  const [expenses, setExpenses] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedExpense, setSelectedExpense] = useState(null); // clicked pill
  const [selectedDay, setSelectedDay] = useState(null); // clicked date cell
  const lastEventClickRef = useRef(0);
  const { fetchExpenseStatus, expStatus, loading } = useEmpExpense();
  const empId = sessionStorage.getItem("empId");
  const { theme } = useTheme();
  const accent = theme?.primaryColor || "#2563eb";

  useEffect(() => {
    if (expStatus?.data?.length > 0) {
      const formattedExpenses = expStatus.data.map((expense) => ({
        title: `${expense.expenseCategory} - ₹${formatAmount(expense.amount)} (${expense.status})`,
        start: parseExpenseDate(expense.date),
        end: parseExpenseDate(expense.date),
        allDay: true,
        resource: expense,
      }));
      setExpenses(formattedExpenses);
    } else {
      setExpenses([]);
    }
  }, [expStatus]);

  useEffect(() => {
    if (!empId) return;
    const month = currentDate.getMonth() + 1;
    const year = currentDate.getFullYear();
    fetchExpenseStatus(empId, month, year, "approved");
  }, [currentDate, empId]);

  // Handle navigation
  const handleNavigate = (newDate) => {
    setCurrentDate(newDate);
  };

  // Click on an expense pill -> details of that single expense
  const handleSelectEvent = (event) => {
    lastEventClickRef.current = Date.now();
    setSelectedDay(null);
    setSelectedExpense(event.resource || event);
  };

  // Click on a date cell -> every expense of that day (or an empty state)
  const handleSelectSlot = ({ start }) => {
    // A pill click can also bubble to the cell; the pill handler wins.
    if (Date.now() - lastEventClickRef.current < 400) return;
    const key = toDayKey(start);
    const items = expenses
      .filter((e) => toDayKey(e.start) === key)
      .map((e) => e.resource);
    setSelectedExpense(null);
    setSelectedDay({ date: start, items });
  };

  const closeDetails = () => {
    setSelectedExpense(null);
    setSelectedDay(null);
  };

  // Custom event style
  const eventStyleGetter = () => {
    return {
      style: {
        backgroundColor: accent,
        color: "white",
        borderRadius: "6px",
        padding: "2px 4px",
        fontSize: "0.85em",
        display: "flex",
        cursor: "pointer",
      },
    };
  };

  return (
    <div className="bg-white p-4 rounded-2xl">
      <p className="mb-3 text-xs text-gray-500 sm:text-sm">
        Hover an expense to preview it. Click an expense — or click a date — to see the
        full details.
      </p>
      {loading && !expenses.length ? (
        <div className="w-full flex items-center justify-center py-10">
          <LoaderSpinner />
        </div>
      ) : (
        <Calendar
          localizer={localizer}
          events={expenses}
          startAccessor="start"
          endAccessor="end"
          // Native RBC tooltip disabled: MUI Tooltip (above) is the styled hover preview.
          tooltipAccessor={() => ""}
          style={{ height: 600 }}
          culture="en-GB"
          views={["month"]}
          date={currentDate}
          onNavigate={handleNavigate}
          selectable="click"
          onSelectEvent={handleSelectEvent}
          onSelectSlot={handleSelectSlot}
          eventPropGetter={eventStyleGetter}
          components={{
            event: CompactEvent,
            month: {
              event: CompactEvent,
            },
          }}
          popup
        />
      )}

      <ExpenseDetailsDialog
        expense={selectedExpense}
        day={selectedDay}
        accent={accent}
        onClose={closeDetails}
      />
    </div>
  );
};
export default ExpenseCalendar;
