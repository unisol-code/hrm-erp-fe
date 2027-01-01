import { useEffect, useState } from "react";
import { IoMdClose, IoMdCheckmarkCircleOutline, IoMdCreate, IoMdEye, IoMdCalendar, IoMdTime, IoMdDocument, IoMdBusiness } from "react-icons/io";
import { MdPending } from "react-icons/md";
import { FaUserTie } from "react-icons/fa";
import { Eye } from "lucide-react";
import { FaEdit } from "react-icons/fa";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import useMediaQuery from "@mui/material/useMediaQuery";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import useAttendence from "../../../../../hooks/unisol/attendence/useAttendence";
import LoaderSpinner from "../../../../../components/LoaderSpinner";
import { useTheme } from "../../../../../hooks/theme/useTheme";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";

const formatDateInput = (dateString) => {
  if (!dateString) return "";
  return new Date(dateString).toISOString().split("T")[0];
};

const formatDateDisplay = (dateString) => {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleDateString("en-GB");
};

const getInitials = (name) => {
  if (!name) return "?";
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
};

const InfoTile = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3 rounded-xl bg-gray-50 border border-gray-100 p-3">
    {Icon && (
      <span className="flex items-center justify-center h-9 w-9 shrink-0 rounded-lg bg-white text-gray-500 shadow-sm">
        <Icon className="text-lg" />
      </span>
    )}
    <div className="flex flex-col min-w-0">
      <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wide">{label}</span>
      <span className="text-sm font-semibold text-gray-800 break-words">{value ?? "N/A"}</span>
    </div>
  </div>
);

const StatusAndApproval = () => {
    const { empId } = useParams();
    const { theme } = useTheme();
    const isSmallScreen = useMediaQuery("(max-width: 767px)");
    const isSuperAdmin = sessionStorage.getItem("isSuperAdminLogin") === "true";

    const {
        getEmployeeLeaveStatusAndApproval,
        employeeLeaveStatusAndApproval,
        loading,
        getLeaveDetailsById,
        editAnyEmployeeLeave,
        leaveDetailsById,
    } = useAttendence();

    const currentYear = new Date().getFullYear();
    const [selectedYear, setSelectedYear] = useState(currentYear);
    const years = Array.from({ length: 11 }, (_, i) => currentYear - 5 + i);

    const [viewOpen, setViewOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [editData, setEditData] = useState(null);
    const [editLoading, setEditLoading] = useState(false);

    useEffect(() => {
        if (empId) {
            getEmployeeLeaveStatusAndApproval(empId, selectedYear);
        }
    }, [empId, selectedYear]);

    const handleView = async (id) => {
        await getLeaveDetailsById(id);
        setViewOpen(true);
    };

    const handleEdit = async (id) => {
        const res = await getLeaveDetailsById(id);
        const data = res?.data ?? res;
        setEditData(data);
        setEditOpen(true);
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        if (!editData) return;
        setEditLoading(true);
        const payload = {
            fromDate: editData.fromDate,
            toDate: editData.toDate,
            reason: editData.reason,
        };
        await editAnyEmployeeLeave(editData._id, payload);
        setEditLoading(false);
        setEditOpen(false);
        setEditData(null);
        if (empId) {
            getEmployeeLeaveStatusAndApproval(empId, selectedYear);
        }
        toast.success("Leave updated successfully");
    };

    const leaveForView = leaveDetailsById;

    const statusBadge = (status) => {
        if (status === "Pending") return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-yellow-100 text-yellow-700 text-xs font-medium"><MdPending className="w-3 h-3" /> Pending</span>;
        if (status === "Approve") return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-green-100 text-green-700 text-xs font-medium"><IoMdCheckmarkCircleOutline className="w-3 h-3" /> Approved</span>;
        if (status === "Reject") return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 text-xs font-medium"><IoMdClose className="w-3 h-3" /> Rejected</span>;
        return <span className="text-xs font-medium text-gray-600">{status}</span>;
    };

    return (
        <div className="w-full rounded-2xl mt-4 min-h-[420px] md:h-[570px] bg-white shadow-md">
            {loading ? (
                <div className="w-full min-h-[320px] md:h-full flex items-center justify-center">
                    <LoaderSpinner />
                </div>
            ) : (
                <div className="w-full h-full flex flex-col rounded-2xl overflow-hidden">
                    
                {/* Header */}
                <div
                    className="py-4 px-4 sm:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    style={{ backgroundColor: theme.secondaryColor }}
                >
                    <div className="flex flex-col min-w-0">
                        <h1 className="text-black/80 text-lg font-semibold">
                            Status & Approval
                        </h1>

                        <p className="text-sm text-gray-600 font-medium mt-0.5 break-words">
                            Employee: {employeeLeaveStatusAndApproval?.[0]?.employeeName || "Employee"}
                        </p>
                    </div>

                    <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(Number(e.target.value))}
                        className="border border-gray-300 rounded-md px-3 py-2 bg-white text-gray-700 text-sm font-medium focus:outline-none focus:ring-2 w-full sm:w-auto"
                        style={{ "--tw-ring-color": theme.primaryColor }}
                    >
                        {years.map((year) => (
                            <option key={year} value={year}>
                                {year}
                            </option>
                        ))}
                    </select>
                </div>


                {/* Table Section */}
                <div className="flex-1 overflow-auto">
                    {employeeLeaveStatusAndApproval?.length > 0 ? (
                        <div className="min-w-full">
                            <table className="hidden md:table min-w-full text-left border-collapse">
                                <thead className="sticky top-0 bg-gray-100 text-gray-700 shadow-sm z-10">
                                    <tr>
                                        <th className="font-semibold px-4 py-3">Leave Date</th>
                                        <th className="font-semibold px-4 py-3">Leave Type</th>
                                        <th className="font-semibold px-4 py-3">Reason</th>
                                        <th className="font-semibold px-4 py-3">Status</th>
                                        <th className="font-semibold px-4 py-3">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {employeeLeaveStatusAndApproval.map((leave) => (
                                        <tr
                                            key={leave._id}
                                            className="border-b hover:bg-gray-50 transition"
                                        >
                                            <td className="px-4 py-3 font-medium text-gray-800 whitespace-nowrap">
                                                {formatDateDisplay(leave.startDate)} –{" "}
                                                {formatDateDisplay(leave.endDate)}
                                            </td>
                                            <td className="px-4 py-3 text-gray-700">{leave.leaveType}</td>
                                            <td className="px-4 py-3 text-gray-600 max-w-[260px]">
                                                <span className="line-clamp-2 break-words">{leave.reason}</span>
                                            </td>
                                            <td className="px-4 py-3">
                                                {statusBadge(leave.status)}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-1">
                                                    {isSuperAdmin && (
                                                        <button
                                                            aria-label="Edit"
                                                            title="Edit"
                                                            className="p-2 rounded-full hover:bg-yellow-100 hover:scale-105 transition-all duration-200"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleEdit(leave._id);
                                                            }}
                                                            style={{ color: theme.primaryColor }}
                                                        >
                                                            <FaEdit className="text-lg" />
                                                        </button>
                                                    )}
                                                    <button
                                                        aria-label="View"
                                                        title="View"
                                                        className="p-2 rounded-full hover:bg-yellow-100 hover:scale-105 transition-all duration-200"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleView(leave._id);
                                                        }}
                                                        style={{ color: theme.primaryColor }}
                                                    >
                                                        <Eye className="text-lg" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            <div className="md:hidden p-3 space-y-3">
                                {employeeLeaveStatusAndApproval.map((leave) => (
                                    <div key={leave._id} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-gray-800 break-words">
                                                    {formatDateDisplay(leave.startDate)} – {formatDateDisplay(leave.endDate)}
                                                </p>
                                                <p className="text-xs text-gray-500 mt-0.5">{leave.leaveType}</p>
                                            </div>
                                            <div className="shrink-0">{statusBadge(leave.status)}</div>
                                        </div>
                                        <p className="text-sm text-gray-600 mt-3 break-words">
                                            {leave.reason || "N/A"}
                                        </p>
                                        <div className="mt-3 flex items-center justify-end gap-1">
                                            {isSuperAdmin && (
                                                <button
                                                    aria-label="Edit"
                                                    title="Edit"
                                                    className="p-2 rounded-full hover:bg-yellow-100 hover:scale-105 transition-all duration-200"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleEdit(leave._id);
                                                    }}
                                                    style={{ color: theme.primaryColor }}
                                                >
                                                    <IoMdCreate className="text-lg" />
                                                </button>
                                            )}
                                            <button
                                                aria-label="View"
                                                title="View"
                                                className="p-2 rounded-full hover:bg-yellow-100 hover:scale-105 transition-all duration-200"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleView(leave._id);
                                                }}
                                                style={{ color: theme.primaryColor }}
                                            >
                                                <IoMdEye className="text-lg" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-gray-500 text-base sm:text-xl font-medium px-4 text-center">
                            <p>No leave requests found.</p>
                        </div>
                    )}
                </div>
                </div>
            )}

            {/* View Dialog */}
            <Dialog
                open={viewOpen}
                onClose={() => setViewOpen(false)}
                maxWidth="md"
                fullScreen={isSmallScreen}
                fullWidth
                PaperProps={{ className: "rounded-2xl overflow-hidden" }}
            >
                <div
                    className="flex items-center justify-between px-5 py-4"
                    style={{ backgroundColor: theme.secondaryColor }}
                >
                    <div className="flex flex-col">
                        <h2 className="text-lg font-semibold text-gray-800">Leave Details</h2>
                        <span className="text-xs text-gray-500">
                            #{leaveForView?._id ? leaveForView._id.slice(-8).toUpperCase() : "—"}
                        </span>
                    </div>
                    <button
                        onClick={() => setViewOpen(false)}
                        className="h-9 w-9 flex items-center justify-center rounded-full bg-white/70 text-gray-600 hover:bg-white hover:text-gray-900 transition"
                        title="Close"
                    >
                        <IoMdClose className="text-xl" />
                    </button>
                </div>

                <DialogContent className="p-5">
                    {leaveForView ? (
                        <div className="space-y-5">
                            {/* Profile hero */}
                            <div className="flex items-center gap-4 rounded-2xl bg-gradient-to-r from-gray-50 to-white border border-gray-100 p-4">
                                <div
                                    className="h-14 w-14 shrink-0 rounded-full flex items-center justify-center text-white text-lg font-semibold shadow"
                                    style={{ backgroundColor: theme.primaryColor }}
                                >
                                    {getInitials(leaveForView.employee?.fullName)}
                                </div>
                                <div className="flex flex-col min-w-0 flex-1">
                                    <span className="text-base font-semibold text-gray-800 truncate">
                                        {leaveForView.employee?.fullName || "N/A"}
                                    </span>
                                    <span className="text-xs text-gray-500 truncate">
                                        {leaveForView.employee?.employeeId || "-"} ·{" "}
                                        {leaveForView.employee?.designation || "-"}
                                    </span>
                                </div>
                                <div className="shrink-0">{statusBadge(leaveForView.status)}</div>
                            </div>

                            {/* Leave information */}
                            <div className="space-y-2">
                                <h3 className="text-sm font-semibold text-gray-700">Leave Information</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <InfoTile icon={IoMdDocument} label="Leave Type" value={leaveForView.leaveType} />
                                    <InfoTile icon={IoMdTime} label="Total Days" value={leaveForView.totalDays} />
                                    <InfoTile icon={IoMdCalendar} label="From Date" value={formatDateDisplay(leaveForView.fromDate)} />
                                    <InfoTile icon={IoMdCalendar} label="To Date" value={formatDateDisplay(leaveForView.toDate)} />
                                    <InfoTile icon={IoMdCalendar} label="Applied On" value={formatDateDisplay(leaveForView.appliedDate)} />
                                    <InfoTile icon={IoMdBusiness} label="Department" value={leaveForView.employee?.department} />
                                    <InfoTile
                                        icon={FaUserTie} 
                                        label="Apply To"
                                        value={leaveForView.applyTo?.fullName || "N/A"}
                                    />
                                    <InfoTile
                                        icon={FaUserTie}
                                        label="Apply To Designation"
                                        value={leaveForView.applyTo?.designation || "N/A"}
                                    />
                                </div>
                            </div>

                            {/* Reason */}
                            <div className="space-y-2">
                                <h3 className="text-sm font-semibold text-gray-700">Reason</h3>
                                <div className="rounded-xl bg-gray-50 border border-gray-100 p-3 overflow-hidden">
                                    <p className="text-sm text-gray-700 whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
                                        {leaveForView.reason || "No reason provided"}
                                    </p>
                                </div>
                            </div>

                            {/* Approval chain */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-sm font-semibold text-gray-700">Approval Chain</h3>
                                    <span className="text-[11px] font-medium text-gray-400">
                                        HR: {leaveForView.hrApprovalStatus || "N/A"}
                                    </span>
                                </div>
                                {leaveForView.approvalChain?.length > 0 ? (
                                    <ol className="relative ml-2 border-l border-gray-200 pl-5 space-y-4">
                                        {leaveForView.approvalChain.map((step, index) => (
                                            <li key={step._id || index} className="relative">
                                                <span
                                                    className="absolute -left-[27px] top-1 h-3.5 w-3.5 rounded-full border-2 border-white shadow"
                                                    style={{ backgroundColor: theme.primaryColor }}
                                                />
                                                <div className="flex items-start justify-between gap-3 rounded-xl border border-gray-100 bg-white p-3 shadow-sm">
                                                    <div className="flex flex-col min-w-0">
                                                        <span className="text-sm font-semibold text-gray-800 truncate">
                                                            {step.approverName || "N/A"}
                                                        </span>
                                                        <span className="text-xs text-gray-500">
                                                            {step.designation || "-"}
                                                        </span>
                                                        {step.actionDate && (
                                                            <span className="text-[11px] text-gray-400 mt-0.5">
                                                                {formatDateDisplay(step.actionDate)}
                                                            </span>
                                                        )}
                                                        {step.remarks && (
                                                            <span className="text-xs text-gray-600 mt-1 whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
                                                                {step.remarks}
                                                            </span>
                                                        )}
                                                    </div>
                                                    {statusBadge(step.status)}
                                                </div>
                                            </li>
                                        ))}
                                    </ol>
                                ) : (
                                    <span className="text-sm text-gray-400">No approval steps</span>
                                )}
                            </div>
                        </div>
                    ) : (
                        <p className="text-gray-500 text-center py-8">Loading leave details...</p>
                    )}
                </DialogContent>

                <DialogActions className="px-5 py-3 border-t border-gray-100 justify-end">
                    <Button onClick={() => setViewOpen(false)}>Close</Button>
                </DialogActions>
            </Dialog>

            {/* Edit Dialog */}
            <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth="md" fullWidth fullScreen={isSmallScreen}>
                <div
                    className="flex items-center justify-between px-4 py-3 rounded-t-md relative"
                    style={{ backgroundColor: theme.secondaryColor }}
                >
                    <h2 className="text-lg font-semibold">Edit Leave</h2>
                    <button
                        onClick={() => setEditOpen(false)}
                        className="text-white hover:text-gray-200 transition"
                        title="Close"
                    >
                        <IoMdClose className="text-2xl" />
                    </button>
                </div>
                <form onSubmit={handleEditSubmit}>
                <DialogContent dividers className="p-4 space-y-4">
                    {editData ? (
                        <div className="space-y-3">
                            <TextField
                                label="Leave Type"
                                value={editData.leaveType || ""}
                                disabled
                                fullWidth
                                size="small"
                                margin="dense"
                            />
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <TextField
                                        label="From Date"
                                        type="date"
                                        value={formatDateInput(editData.fromDate)}
                                        onChange={(e) => setEditData({ ...editData, fromDate: e.target.value })}
                                        fullWidth
                                        size="small"
                                        margin="dense"
                                        inputProps={{ min: "2020-01-01" }}
                                        InputLabelProps={{ shrink: true }}
                                    />
                                    <TextField
                                        label="To Date"
                                        type="date"
                                        value={formatDateInput(editData.toDate)}
                                        onChange={(e) => setEditData({ ...editData, toDate: e.target.value })}
                                        fullWidth
                                        size="small"
                                        margin="dense"
                                        inputProps={{ min: "2020-01-01" }}
                                        InputLabelProps={{ shrink: true }}
                                    />
                                </div>
                            <TextField
                                label="Reason"
                                value={editData.reason || ""}
                                onChange={(e) => setEditData({ ...editData, reason: e.target.value })}
                                fullWidth
                                size="small"
                                margin="dense"
                                rows={2}
                            />
                            <TextField
                                label="Status (Read Only)"
                                value={editData.status || ""}
                                disabled
                                fullWidth
                                size="small"
                                margin="dense"
                            />
                        </div>
                    ) : (
                        <p className="text-gray-500 text-center py-4">Loading leave data...</p>
                    )}
                </DialogContent>
                <DialogActions className="px-4 py-3 border-t border-gray-200 justify-end gap-2">
                    <Button onClick={() => setEditOpen(false)}>Cancel</Button>
                    <Button
                        type="submit"
                        variant="contained"
                        disabled={editLoading}
                    >
                        {editLoading ? "Updating..." : "Update Leave"}
                    </Button>
                </DialogActions>
                </form>
            </Dialog>
        </div>
    );

};

export default StatusAndApproval;
