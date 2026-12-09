import { Calendar, dateFnsLocalizer } from "react-big-calendar";
import { format, parse, startOfWeek, getDay } from "date-fns";
import { enGB } from "date-fns/locale";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { useEffect, useRef, useState } from "react";
import Tooltip from "@mui/material/Tooltip";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import useAttendence from "../../../../../hooks/unisol/attendence/useAttendence";
import { useParams } from "react-router-dom";
import { useTheme } from "../../../../../hooks/theme/useTheme";
import LoaderSpinner from "../../../../../components/LoaderSpinner";

const locales = { "en-GB": enGB };
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

// ---------- helpers ----------

// Local (time-stripped) date for Date / "YYYY-MM-DD" / ISO values.
const toLocalDay = (value) => {
  if (!value) return new Date(NaN);
  if (value instanceof Date) {
    return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  }
  const match = String(value).slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (match) {
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  }
  const d = new Date(value);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
};

const formatDateLong = (value) => {
  const d = toLocalDay(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// Short label used inside the pill, e.g. "1 Dec – 3 Dec" (existing behaviour).
const formatDateDisplay = (value) => {
  const d = toLocalDay(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

// Works for both the raw API item and the formatted calendar event.
const getLeaveDates = (leave) => ({
  from: toLocalDay(
    leave?.fromDate || leave?.displayStartDate || leave?.displayStart || leave?.start
  ),
  to: toLocalDay(
    leave?.toDate || leave?.displayEndDate || leave?.displayEnd || leave?.end
  ),
});

const getTotalDays = (leave) => {
  if (leave?.totalDays != null && leave.totalDays !== "") return leave.totalDays;
  const { from, to } = getLeaveDates(leave);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime()) || to < from) return null;
  return Math.round((to - from) / 86400000) + 1; // inclusive of both ends
};

const formatDateRange = (leave) => {
  const { from, to } = getLeaveDates(leave);
  if (Number.isNaN(from.getTime())) return "";
  if (Number.isNaN(to.getTime()) || from.getTime() === to.getTime()) {
    return formatDateLong(from);
  }
  return `${formatDateLong(from)} – ${formatDateLong(to)}`;
};

const capitalize = (v) =>
  v ? String(v).charAt(0).toUpperCase() + String(v).slice(1) : "—";

const STATUS_STYLES = {
  approved: "bg-green-100 text-green-700",
  pending: "bg-amber-100 text-amber-700",
  rejected: "bg-red-100 text-red-700",
  declined: "bg-red-100 text-red-700",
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

// ---------- leave detail pieces ----------

const DetailRow = ({ label, children }) => (
  <div className="flex items-start justify-between gap-4 border-b border-gray-100 py-2 last:border-b-0 last:pb-0">
    <span className="shrink-0 text-sm text-gray-500">{label}</span>
    <span className="text-right text-sm font-medium text-gray-800 break-words">
      {children}
    </span>
  </div>
);

// All API fields of one leave; fields absent in the API response are skipped.
const LeaveDetails = ({ leave }) => {
  if (!leave) return null;
  const employee = leave.employee && typeof leave.employee === "object" ? leave.employee : null;
  const applyTo = leave.applyTo && typeof leave.applyTo === "object" ? leave.applyTo : null;
  const applyToName = applyTo?.fullName || (typeof leave.applyTo === "string" ? leave.applyTo : null);
  const totalDays = getTotalDays(leave);
  const appliedOn = leave.appliedDate || leave.appliedOn || leave.createdAt;

  return (
    <div>
      <DetailRow label="Leave Type">{leave.leaveType || leave.title || "—"}</DetailRow>
      <DetailRow label="From Date">{formatDateLong(getLeaveDates(leave).from)}</DetailRow>
      <DetailRow label="To Date">{formatDateLong(getLeaveDates(leave).to)}</DetailRow>
      {totalDays != null ? (
        <DetailRow label="Total Days">
          {totalDays} day{Number(totalDays) !== 1 ? "s" : ""}
        </DetailRow>
      ) : null}
      {appliedOn ? <DetailRow label="Applied On">{formatDateLong(appliedOn)}</DetailRow> : null}
      {leave.status ? (
        <DetailRow label="Status">
          <StatusBadge status={leave.status} />
        </DetailRow>
      ) : null}
      {leave.hrApprovalStatus ? (
        <DetailRow label="HR Approval">
          <StatusBadge status={leave.hrApprovalStatus} />
        </DetailRow>
      ) : null}
      {employee?.fullName ? <DetailRow label="Employee">{employee.fullName}</DetailRow> : null}
      {employee?.employeeId ? <DetailRow label="Employee ID">{employee.employeeId}</DetailRow> : null}
      {employee?.designation ? <DetailRow label="Designation">{employee.designation}</DetailRow> : null}
      {leave.department || employee?.department ? (
        <DetailRow label="Department">{leave.department || employee.department}</DetailRow>
      ) : null}
      {applyToName ? <DetailRow label="Apply To">{applyToName}</DetailRow> : null}
      {applyTo?.designation ? (
        <DetailRow label="Apply To Designation">{applyTo.designation}</DetailRow>
      ) : null}

      <div className="mt-3">
        <div className="mb-1 text-sm text-gray-500">Reason</div>
        <p className="whitespace-pre-wrap break-words rounded-xl bg-gray-50 p-3 text-sm text-gray-700">
          {leave.reason?.trim() ? leave.reason : "No reason provided"}
        </p>
      </div>

      {Array.isArray(leave.approvalChain) && leave.approvalChain.length > 0 ? (
        <div className="mt-3">
          <div className="mb-2 text-sm text-gray-500">Approval Chain</div>
          <div className="space-y-2">
            {leave.approvalChain.map((step, index) => (
              <div
                key={step?._id || index}
                className="flex items-start justify-between gap-3 rounded-xl border border-gray-100 p-3"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-gray-800">
                    {step?.approverName || "Approver"}
                  </div>
                  <div className="text-xs text-gray-500">
                    {[step?.designation, step?.actionDate ? formatDateLong(step.actionDate) : null]
                      .filter(Boolean)
                      .join(" • ")}
                  </div>
                  {step?.remarks ? (
                    <div className="mt-1 whitespace-pre-wrap break-words text-xs text-gray-600">
                      {step.remarks}
                    </div>
                  ) : null}
                </div>
                {step?.status ? <StatusBadge status={step.status} /> : null}
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
};

// Hover preview content (MUI Tooltip renders in a portal, so RBC's
// overflow:hidden cells cannot clip it).
const LeaveTooltipContent = ({ leave }) => {
  const totalDays = getTotalDays(leave);
  const department = leave.department || leave.employee?.department;
  return (
    <div className="min-w-[180px] max-w-[280px]">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-bold">{leave.leaveType || leave.title || "Leave"}</span>
        {totalDays != null ? (
          <span className="text-sm font-bold">
            {totalDays} day{Number(totalDays) !== 1 ? "s" : ""}
          </span>
        ) : null}
      </div>
      <div className="mt-1 space-y-0.5 text-xs opacity-90">
        <div>{formatDateRange(leave)}</div>
        {department ? <div>{department}</div> : null}
        {leave.status ? <div>Status: {capitalize(leave.status)}</div> : null}
        {leave.reason?.trim() ? (
          <div className="italic">Reason: {leave.reason}</div>
        ) : null}
      </div>
      <div className="mt-1.5 text-[11px] italic opacity-70">Click to view full details</div>
    </div>
  );
};

// Compact pill shown inside the (narrow) date cell. Defined outside the
// parent so it is not remounted on every render.
const CompactLeaveEvent = ({ event }) => {
  const leave = event.resource || event;
  const startDisplay = formatDateDisplay(event.displayStartDate || event.displayStart || event.start);
  const endDisplay = formatDateDisplay(event.displayEndDate || event.displayEnd || event.end);

  return (
    <Tooltip
      title={<LeaveTooltipContent leave={leave} />}
      placement="top"
      arrow
      enterDelay={250}
      enterNextDelay={100}
      sx={{ maxWidth: { xs: 260, sm: 320 } }}
    >
      <span className="block cursor-pointer leading-tight">
        <span className="block truncate text-xs font-semibold">
          {event.title || leave.leaveType} ({startDisplay} – {endDisplay})
        </span>
        {event.reason || leave.reason ? (
          <span className="block truncate text-xs italic">{event.reason || leave.reason}</span>
        ) : null}
      </span>
    </Tooltip>
  );
};

// Single dialog reused for: clicked leave pill, and clicked date cell
// (lists every leave covering that day).
const LeaveDetailsDialog = ({ leave, day, accent, onClose }) => {
  const open = Boolean(leave) || Boolean(day);
  const dayItems = day?.items || [];

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 2 }}>
        <span>
          {leave
            ? leave.leaveType || leave.title || "Leave Details"
            : `Leaves on ${formatDateLong(day?.date)}`}
          {leave ? (
            <span className="mt-0.5 block text-sm font-normal text-gray-500">
              {formatDateRange(leave)}
              {getTotalDays(leave) != null
                ? ` • ${getTotalDays(leave)} day${Number(getTotalDays(leave)) !== 1 ? "s" : ""}`
                : ""}
            </span>
          ) : dayItems.length > 0 ? (
            <span className="mt-0.5 block text-sm font-normal text-gray-500">
              {dayItems.length} leave{dayItems.length !== 1 ? "s" : ""} on this day
            </span>
          ) : null}
        </span>
        <IconButton onClick={onClose} size="small" aria-label="Close" sx={{ mt: -0.5 }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {leave ? (
          <LeaveDetails leave={leave} />
        ) : dayItems.length > 0 ? (
          <div className="space-y-4">
            {dayItems.map((item, idx) => (
              <div key={item._id || idx} className="rounded-xl border border-gray-200 p-3 sm:p-4">
                <div className="mb-1 flex items-center justify-between gap-3">
                  <span className="font-semibold text-gray-800">
                    {item.leaveType || item.title || "Leave"}
                  </span>
                  {item.status ? <StatusBadge status={item.status} /> : null}
                </div>
                <LeaveDetails leave={item} />
              </div>
            ))}
          </div>
        ) : (
          <p className="py-2 text-sm text-gray-500">
            No leaves on {formatDateLong(day?.date)}.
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

const CalenderLeaves = () => {
  const { getApprovedLeavesOfEmployee, approvedLeavesOfEmployee, loading } =
    useAttendence();
  const { theme } = useTheme();
  const accent = theme?.primaryColor || "#2563eb";
  const { empId } = useParams();

  const [leaves, setLeaves] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedLeave, setSelectedLeave] = useState(null); // clicked pill
  const [selectedDay, setSelectedDay] = useState(null); // clicked date cell
  const lastEventClickRef = useRef(0);

  // Fetch leaves whenever date/empId changes
  useEffect(() => {
    if (!empId) return;
    const month = currentDate.getMonth() + 1;
    const year = currentDate.getFullYear();
    getApprovedLeavesOfEmployee(empId, month, year);
  }, [empId, currentDate]);

  useEffect(() => {
    if (approvedLeavesOfEmployee?.data) {
      const formattedLeaves = approvedLeavesOfEmployee.data.map((item) => {
        const parseAsLocalDate = (isoString) => {
          const d = new Date(isoString);
          return new Date(d.getFullYear(), d.getMonth(), d.getDate());
        };

        const startDate = parseAsLocalDate(item.fromDate);
        const endDate = parseAsLocalDate(item.toDate);

        // RBC needs end exclusive → add +1 only if multi-day
        let endForCalendar = new Date(endDate);
        if (startDate.getTime() !== endDate.getTime()) {
          endForCalendar.setDate(endForCalendar.getDate() + 1);
        }

        return {
          id: item._id,
          title: item.leaveType,
          reason: item.reason,
          start: startDate,
          end: endForCalendar,
          displayStart: item.fromDate,
          displayEnd: item.toDate,
          displayStartDate: startDate,
          displayEndDate: endDate,
          allDay: true,
          resource: item,
        };
      });

      setLeaves(formattedLeaves);
    } else {
      setLeaves([]);
    }
  }, [approvedLeavesOfEmployee]);

  // Handle navigation between months
  const handleNavigate = (newDate) => {
    setCurrentDate(newDate);
  };

  // Raw API item + formatted-event fields, so the dialog has every field.
  const toLeaveDetail = (event) => ({
    ...(event.resource || {}),
    title: event.title,
    reason: event.reason ?? event.resource?.reason,
    displayStart: event.displayStart,
    displayEnd: event.displayEnd,
    displayStartDate: event.displayStartDate,
    displayEndDate: event.displayEndDate,
    start: event.start,
    end: event.end,
  });

  // Click on a leave pill -> details of that single leave
  const handleSelectEvent = (event) => {
    lastEventClickRef.current = Date.now();
    setSelectedDay(null);
    setSelectedLeave(toLeaveDetail(event));
  };

  // Click on a date cell -> every leave covering that day (or an empty state)
  const handleSelectSlot = ({ start }) => {
    // A pill click can also bubble to the cell; the pill handler wins.
    if (Date.now() - lastEventClickRef.current < 400) return;
    const day = toLocalDay(start);
    const items = leaves
      .filter((e) => day >= toLocalDay(e.displayStartDate) && day <= toLocalDay(e.displayEndDate))
      .map(toLeaveDetail);
    setSelectedLeave(null);
    setSelectedDay({ date: start, items });
  };

  const closeDetails = () => {
    setSelectedLeave(null);
    setSelectedDay(null);
  };

  // Style for events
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
    <div className="w-full overflow-x-auto rounded-2xl bg-white p-2 md:p-4">
      <p className="mb-3 text-xs text-gray-500 sm:text-sm">
        Hover a leave to preview it. Click a leave — or click a date — to see the full
        details.
      </p>
      {loading && !leaves.length ? (
        <div className="w-full flex items-center justify-center py-10">
          <LoaderSpinner />
        </div>
      ) : (
        <Calendar
          localizer={localizer}
          events={leaves}
          startAccessor="start"
          endAccessor="end"
          // Native RBC tooltip disabled: MUI Tooltip (above) is the styled hover preview.
          tooltipAccessor={() => ""}
          style={{ height: "clamp(380px, 60vh, 600px)" }}
          culture="en-GB"
          views={["month"]}
          date={currentDate}
          onNavigate={handleNavigate}
          selectable="click"
          onSelectEvent={handleSelectEvent}
          onSelectSlot={handleSelectSlot}
          eventPropGetter={eventStyleGetter}
          components={{
            event: CompactLeaveEvent,
            month: {
              event: CompactLeaveEvent,
            },
          }}
          popup
          popupOffset={{ x: 0, y: 20 }}
        />
      )}

      <LeaveDetailsDialog
        leave={selectedLeave}
        day={selectedDay}
        accent={accent}
        onClose={closeDetails}
      />
    </div>
  );
};

export default CalenderLeaves;
