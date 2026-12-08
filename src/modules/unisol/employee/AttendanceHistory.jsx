import useEmpAttendence from "../../../hooks/unisol/empAttendence/useEmpAttendence";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import employeeRunningLogo from "../../../assets/images/employeeRunning.png";
import Breadcrumb from "../../../components/BreadCrumb";
import Select from "react-select";
import {
  FaRegCalendarAlt,
  FaClock,
  FaUser,
  FaChartBar,
  FaCalendarWeek,
  FaCheckCircle,
  FaTimesCircle,
  FaChevronDown,
  FaChevronUp,
  FaBuilding,
  FaUserTie,
} from "react-icons/fa";
import { useTheme } from "../../../hooks/theme/useTheme";
import LoaderSpinner from "../../../components/LoaderSpinner";

const AttendanceHistory = () => {
  const navigate = useNavigate();
  const [localLoading, setLocalLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [todayDate, setTodayDate] = useState(new Date());
  const [isSummaryCollapsed, setIsSummaryCollapsed] = useState(true);
  const [isWeeklyCollapsed, setIsWeeklyCollapsed] = useState(false);
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const years = Array.from({ length: 50 }, (_, i) => currentYear - i);

  const { theme } = useTheme();
  const {
    fetchEmpById,
    empById,
    getAttendanceSummary,
    attendenceSummary,
    getTwoMonthAttendance,
    twoMonthAttendence,
    getWeeklyAttendance,
    weeklyAttendence,
    loading,
  } = useEmpAttendence();
  // Emp Id
  const empId = sessionStorage.getItem("empId");

  const yearOptions = years.map((year) => ({
    value: year,
    label: year.toString(),
  }));

  useEffect(() => {
    setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
  }, []);

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        await Promise.all([
          // getAttendanceSummary(empId),
          fetchEmpById(empId),
          getWeeklyAttendance(empId),
        ]);
      } catch (error) {
        console.error("Error fetching attendance data:", error);
      } finally {
        setLocalLoading(false);
      }
    };

    if (empId) {
      fetchAllData();
    }
  }, [empId]);

  useEffect(() => {
    getTwoMonthAttendance(empId, selectedYear);
  }, [selectedYear]);

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const [year, month, day] = dateString.split("T")[0].split("-");
    return `${day}|${month}|${year}`;
  };

  console.log("Attendence Summary: ", attendenceSummary);
  console.log("Two Month Attendece: ", twoMonthAttendence);
  console.log("Weekly Attendence: ", weeklyAttendence);
  console.log("Get Emp By Id: ", empById);

  const onRowClick = (month) => {
    const monthName = month?.split(" ")[0] || month;
    navigate(`/EmployeeDashboard/emp/attendanceHistory/monthlyAttendance/${selectedYear}/${monthName}`);
  };

  return (
    <div className="min-h-screen flex flex-col w-full pt-0 px-0 sm:pt-0 sm:px-0">
      <Breadcrumb
        linkText={[
          { text: "Dashboard", href: "/EmployeeDashboard" },
          { text: "Attendance History" },
        ]}
      />
      <div className="flex flex-col gap-4">
        <div className="text-xl sm:text-2xl font-bold py-4 px-4 sm:px-8 flex items-center rounded-2xl bg-white shadow-lg gap-3">
          <FaRegCalendarAlt className="text-blue-600 shrink-0" />
          <span>Attendance History</span>
        </div>

        {loading || localLoading ? (
          <div className="bg-white w-full py-4 flex items-center justify-center">
            <LoaderSpinner />
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {/* Employee Info and Current Time Section */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden w-full">
              <div className="grid grid-cols-1 lg:grid-cols-2 p-4 sm:p-6 lg:p-8 gap-6">
                {/* Clock Section */}
                <div className="flex flex-col sm:flex-row items-center justify-between px-4 sm:px-6 py-6 gap-4 rounded-lg bg-gradient-to-r from-[rgba(255,211,112,0.29)] to-[#5C6AC5] w-full min-w-0">
                  <div className="flex flex-col items-center sm:items-start text-center sm:text-left min-w-0">
                    <p className="text-xl sm:text-2xl xl:text-3xl font-bold text-[#424242]">
                      Today
                    </p>
                    <h1 className="text-sm sm:text-base font-medium text-[#424242]">
                      {todayDate.toLocaleDateString("en-GB")}
                    </h1>
                    <h1 className="text-sm sm:text-base font-medium text-[#424242]">
                      {todayDate.toLocaleDateString("en-GB", {
                        weekday: "long",
                      })}
                    </h1>
                  </div>

                  <img
                    src={employeeRunningLogo}
                    className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 xl:w-28 xl:h-28 object-contain shrink-0 hidden sm:block"
                    alt=""
                  />

                  <div className="flex flex-col items-center sm:items-end text-center sm:text-right min-w-0">
                    <h1 className="text-sm sm:text-base font-medium text-[#D9F0C5]">
                      Current Time
                    </h1>
                    <p className="text-xl sm:text-2xl xl:text-4xl font-bold text-[#D9F0C5] font-mono break-all">
                      {currentTime.toLocaleTimeString()}
                    </p>
                  </div>
                </div>

                {/* Employee Profile Card */}
                <div className="flex flex-col sm:flex-row items-center p-4 sm:p-6 bg-gradient-to-r from-[#f8fafc] to-[#e0e7ff] rounded-2xl shadow-lg border border-[#e0e7ff] w-full min-w-0 gap-4">
                  <div className="w-full sm:flex-1 flex flex-col justify-center gap-4 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <h1 className="text-xl sm:text-2xl font-bold text-[#515B96] break-words">
                        {empById?.fullName}
                      </h1>
                    </div>
                    <div className="space-y-3 text-gray-700">
                      {/* Employee ID */}
                      <div className="flex items-start sm:items-center text-sm sm:text-base gap-2 min-w-0">
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-gray-200 text-blue-600 flex-shrink-0 mt-0.5 sm:mt-0">
                          <FaUser className="text-[#515B96]" />
                        </span>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-2 min-w-0">
                          <span className="font-semibold whitespace-nowrap">
                            Employee ID:
                          </span>
                          <span className="text-gray-600 break-words">
                            {empById?.employeeId}
                          </span>
                        </div>
                      </div>

                      {/* Department */}
                      <div className="flex items-start sm:items-center text-sm sm:text-base gap-2 min-w-0">
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-gray-200 text-green-600 flex-shrink-0 mt-0.5 sm:mt-0">
                          <FaBuilding className="text-[#515B96]" />
                        </span>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-2 min-w-0">
                          <span className="font-semibold whitespace-nowrap">
                            Department:
                          </span>
                          <span className="text-gray-600 break-words">
                            {empById?.department}
                          </span>
                        </div>
                      </div>

                      {/* Position */}
                      <div className="flex items-start sm:items-center text-sm sm:text-base gap-2 min-w-0">
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-gray-200 text-purple-600 flex-shrink-0 mt-0.5 sm:mt-0">
                          <FaUserTie className="text-[#515B96]" />
                        </span>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-2 min-w-0">
                          <span className="font-semibold whitespace-nowrap">
                            Position:
                          </span>
                          <span className="text-gray-600 break-words">
                            {empById?.designation}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Profile Image */}
                  <div className="flex justify-center items-center shrink-0">
                    <img
                      className="w-[120px] h-[120px] sm:w-[140px] sm:h-[140px] xl:w-[170px] xl:h-[170px] rounded-full object-cover border-4 border-blue-200 shadow-xl"
                      src={
                        empById?.photo ||
                        "https://plus.unsplash.com/premium_photo-1690086519096-0594592709d3?q=80&w=2071&auto=format&fit=crop"
                      }
                      alt="Employee Profile"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Attendance Summary and Weekly Overview Section - Stacked Vertically */}
            <div className="flex flex-col gap-4">
              {/* Attendance Summary Section */}
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                <div className="w-full min-h-[60px] bg-gradient-to-r from-[rgba(255,211,112,0.29)] to-gray-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-4 sm:px-8 py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <FaChartBar className="text-blue-600 text-xl shrink-0" />
                    <h2 className="font-bold text-lg sm:text-xl text-gray-700">
                      Attendance Summary
                    </h2>
                  </div>
                  <div className="flex items-center gap-3 sm:gap-5 w-full sm:w-auto justify-between sm:justify-end">
                    {!isSummaryCollapsed && (
                      <Select
                        options={yearOptions}
                        value={yearOptions.find(
                          (opt) => opt.value === selectedYear
                        )}
                        onChange={(option) =>
                          setSelectedYear(option ? option.value : null)
                        }
                        placeholder="Select Year"
                        isClearable
                        menuPortalTarget={document.body}
                        styles={{
                          container: (base) => ({ ...base, minWidth: 120, flex: 1 }),
                          menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                        }}
                      />
                    )}
                    <button
                      onClick={() => setIsSummaryCollapsed(!isSummaryCollapsed)}
                      className="focus:outline-none shrink-0 p-1"
                      aria-label="Toggle attendance summary"
                    >
                      {isSummaryCollapsed ? (
                        <FaChevronDown className="text-gray-600" />
                      ) : (
                        <FaChevronUp className="text-gray-600" />
                      )}
                    </button>
                  </div>
                </div>
                {!isSummaryCollapsed && (
                  <div className="px-4 py-4">
                    <div className="w-full overflow-x-auto rounded-lg border border-gray-200">
                      <table className="w-full text-center">
                        <thead className="hidden md:table-header-group bg-gray-100 border-b-2 border-gray-300">
                          <tr className="font-semibold text-gray-600 h-[40px]">
                            <th className="px-4 whitespace-normal">Month</th>
                            <th className="px-4 whitespace-normal">Present Days</th>
                            <th className="px-4 whitespace-normal">Absent Days</th>
                            <th className="px-4 whitespace-normal">Leave Taken</th>
                          </tr>
                        </thead>
                        <tbody>
                          {twoMonthAttendence?.map((data) => (
                            <>
                              <tr
                                key={data?._id}
                                className="hidden md:table-row h-[50px] hover:bg-gray-50 transition-colors border-b border-gray-200 cursor-pointer"
                                onClick={() => onRowClick(data?.month)}
                                title="Click to view monthly attendance"
                              >
                                <td className="px-4 whitespace-normal">{data?.month}</td>
                                <td className="px-4 whitespace-normal">
                                  <span className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                                    {data?.totalPresent}
                                  </span>
                                </td>
                                <td className="px-4 whitespace-normal">
                                  <span className="bg-red-50 text-red-700 px-3 py-1 rounded-full text-sm font-medium">
                                    {data?.totalAbsent}
                                  </span>
                                </td>
                                <td className="px-4 whitespace-normal">
                                  <span className="bg-yellow-50 text-yellow-700 px-3 py-1 rounded-full text-sm font-medium">
                                    {data?.totalLeavesTaken}
                                  </span>
                                </td>
                              </tr>
                              <tr
                                key={`${data?._id}-card`}
                                className="md:hidden table-row cursor-pointer"
                                onClick={() => onRowClick(data?.month)}
                              >
                                <td className="px-4 py-3 border-b border-gray-100">
                                  <div className="flex justify-between items-center mb-2 gap-4">
                                    <span className="font-semibold text-sm">Month</span>
                                    <span className="font-medium text-right">{data?.month}</span>
                                  </div>
                                  <div className="flex justify-between items-center mb-2 gap-4">
                                    <span className="font-semibold text-sm">Present Days</span>
                                    <span className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                                      {data?.totalPresent}
                                    </span>
                                  </div>
                                  <div className="flex justify-between items-center mb-2 gap-4">
                                    <span className="font-semibold text-sm">Absent Days</span>
                                    <span className="bg-red-50 text-red-700 px-3 py-1 rounded-full text-sm font-medium">
                                      {data?.totalAbsent}
                                    </span>
                                  </div>
                                  <div className="flex justify-between items-center gap-4">
                                    <span className="font-semibold text-sm">Leave Taken</span>
                                    <span className="bg-yellow-50 text-yellow-700 px-3 py-1 rounded-full text-sm font-medium">
                                      {data?.totalLeavesTaken}
                                    </span>
                                  </div>
                                </td>
                              </tr>
                            </>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>

              {/* Weekly Overview Section */}
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                <div className="w-full min-h-[60px] bg-gradient-to-r from-[rgba(255,211,112,0.29)] to-gray-200 bg-opacity-50 flex items-center justify-between gap-3 px-4 sm:px-8 py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <FaCalendarWeek className="text-orange-600 text-xl shrink-0" />
                    <h2 className="font-bold text-lg sm:text-xl text-gray-700">
                      Weekly Overview
                    </h2>
                  </div>
                  <button
                    onClick={() => setIsWeeklyCollapsed(!isWeeklyCollapsed)}
                    className="focus:outline-none shrink-0 p-1"
                    aria-label="Toggle weekly overview"
                  >
                    {isWeeklyCollapsed ? (
                      <FaChevronDown className="text-gray-600" />
                    ) : (
                      <FaChevronUp className="text-gray-600" />
                    )}
                  </button>
                </div>
                {!isWeeklyCollapsed && (
                  <div className="px-4 py-4">
                    <div className="w-full overflow-x-auto rounded-lg border border-gray-200">
                      <table className="w-full text-center">
                        <thead className="hidden md:table-header-group bg-gray-100 border-b-2 border-gray-300">
                          <tr className="font-semibold text-gray-600 h-[40px]">
                            <th className="px-4 whitespace-normal">Date</th>
                            <th className="px-2 whitespace-normal">Day</th>
                            <th className="px-4 whitespace-normal">Status</th>
                            <th className="px-4 whitespace-normal">Leave Type</th>
                          </tr>
                        </thead>
                        <tbody>
                          {weeklyAttendence?.map((data) => (
                            <>
                              <tr
                                key={data?._id}
                                className="hidden md:table-row h-[60px] border-b border-gray-200 hover:bg-gray-50 transition-colors"
                              >
                                <td className="px-4 whitespace-normal">{formatDate(data?.date)}</td>
                                <td className="px-4 whitespace-normal text-gray-500">
                                  {data?.day}
                                </td>
                                <td className="px-4 whitespace-normal">
                                  {data?.status === "Present" ? (
                                    <div className="flex items-center justify-center gap-2">
                                      <FaCheckCircle className="text-green-500" />
                                      <span className="text-green-700 px-4 py-2 rounded-lg font-medium">
                                        Present
                                      </span>
                                    </div>
                                  ) : data?.status === "Holiday" ? (
                                    <div className="flex items-center justify-center gap-2">
                                      <FaRegCalendarAlt className="text-blue-500" />
                                      <span className="text-blue-700 px-4 py-2 rounded-lg font-medium">
                                        Holiday
                                      </span>
                                    </div>
                                  ) : data?.status === "Leave" ? (
                                    <div className="flex items-center justify-center gap-2">
                                      <FaCheckCircle className="text-red-500" />
                                      <span className="text-red-700 px-4 py-2 rounded-lg font-medium">
                                        Leave
                                      </span>
                                    </div>
                                  ) : (
                                    <div className="flex items-center justify-center gap-2">
                                      <FaTimesCircle className="text-red-500" />
                                      <span className="text-red-700 px-4 py-2 rounded-lg font-medium">
                                        Absent
                                      </span>
                                    </div>
                                  )}
                                </td>

                                <td className="px-4 whitespace-normal text-gray-500">
                                  {data?.leaveType || "N/A"}
                                </td>
                              </tr>
                              <tr key={`${data?._id}-card`} className="md:hidden table-row">
                                <td className="px-4 py-3 border-b border-gray-100">
                                  <div className="flex flex-col gap-3">
                                    <div className="flex justify-between items-center gap-4">
                                      <span className="font-semibold text-sm">Date</span>
                                      <span className="font-medium text-right">{formatDate(data?.date)}</span>
                                    </div>
                                    <div className="flex justify-between items-center gap-4">
                                      <span className="font-semibold text-sm">Day</span>
                                      <span className="text-gray-500 text-right">{data?.day}</span>
                                    </div>
                                    <div className="flex justify-between items-center gap-4">
                                      <span className="font-semibold text-sm">Status</span>
                                      {data?.status === "Present" ? (
                                        <div className="flex items-center gap-2">
                                          <FaCheckCircle className="text-green-500" />
                                          <span className="text-green-700 px-3 py-1 rounded-lg font-medium">Present</span>
                                        </div>
                                      ) : data?.status === "Holiday" ? (
                                        <div className="flex items-center gap-2">
                                          <FaRegCalendarAlt className="text-blue-500" />
                                          <span className="text-blue-700 px-3 py-1 rounded-lg font-medium">Holiday</span>
                                        </div>
                                      ) : data?.status === "Leave" ? (
                                        <div className="flex items-center gap-2">
                                          <FaCheckCircle className="text-red-500" />
                                          <span className="text-red-700 px-3 py-1 rounded-lg font-medium">Leave</span>
                                        </div>
                                      ) : (
                                        <div className="flex items-center gap-2">
                                          <FaTimesCircle className="text-red-500" />
                                          <span className="text-red-700 px-3 py-1 rounded-lg font-medium">Absent</span>
                                        </div>
                                      )}
                                    </div>
                                    <div className="flex justify-between items-center gap-4">
                                      <span className="font-semibold text-sm">Leave Type</span>
                                      <span className="text-gray-500 text-right">{data?.leaveType || "N/A"}</span>
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            </>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceHistory;
