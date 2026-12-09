import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import { useEffect, useState, useMemo } from "react";
import CloseIcon from "@mui/icons-material/Close";
import useEmpDashboard from "../../../hooks/unisol/empDashboard/empDashboard";
import Skeleton from "react-loading-skeleton";
import {
  HiOutlineCalendar,
  HiOutlineClock,
  HiOutlineLocationMarker,
  HiOutlineUser,
  HiOutlineUsers,
  HiOutlineDocumentText,
  HiOutlineClipboardList,
  HiOutlineLink,
} from "react-icons/hi";
import { useTheme } from "../../../hooks/theme/useTheme";
import LoaderSpinner from "../../LoaderSpinner";
import SanitizedHTML from "../../../utils/SanitizedHTML";

const extractMeetLink = (html) => {
  if (!html) return null;
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  const link = doc.querySelector("a[href*='meet.google.com']");
  return link?.href || null;
};

const ViewMeetingDetails = ({ openDialog, closeDialog, meeting, meetingId }) => {
  const [open, setOpen] = useState(openDialog);
  const { getMeetingDetails, meetingDetails, resetMeetingDetails, loading } =
    useEmpDashboard();
  const { theme } = useTheme();

  const isUsingPassedMeeting = !!meeting;
  const meetingData = meeting || meetingDetails;

  const meetLink = useMemo(() => extractMeetLink(meetingData?.description), [meetingData?.description]);

  useEffect(() => {
    if (meetingId && !meeting) {
      getMeetingDetails(meetingId);
    }
  }, [meetingId, meeting]);

  const handleClose = () => {
    resetMeetingDetails();
    setOpen(false);
    closeDialog();
  };

  useEffect(() => {
    setOpen(openDialog);
  }, [openDialog]);

  // Use passed meeting data immediately, ignore hook loading state
  const isLoading = !isUsingPassedMeeting && loading;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="lg"
      componentsProps={{
        backdrop: {
          style: {
            backdropFilter: "blur(8px)",
            backgroundColor: "rgba(0, 0, 0, 0.3)",
          },
        },
      }}
      sx={{
        "& .MuiDialog-container": {
          zIndex: "2000 !important",
        },
        "& .MuiPaper-root": {
          zIndex: "2001 !important",
        },
      }}
    >
      <DialogTitle>
        <div
          className="flex items-center justify-between gap-5 p-4 rounded-t-md"
          style={{ backgroundColor: theme.secondaryColor }}
        >
          <div className="flex items-center gap-2">
            <HiOutlineCalendar className="text-2xl text-[#709EB1]" />
            <h2 className="font-bold text-[#2d3a4e]">Meeting Details</h2>
          </div>
          <CloseIcon className="cursor-pointer" onClick={handleClose} />
        </div>
      </DialogTitle>

      <DialogContent className="bg-gradient-to-r from-[#f8fafc] to-[#e0e7ff] max-h-[80vh] overflow-y-auto">
        {
            isLoading ? (<div className="w-full py-4 flex justify-center"><LoaderSpinner /></div>) : (
            <div className="py-6 grid grid-cols-1 gap-6 text-sm">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-4 items-start">
                <div className="col-span-1 font-semibold flex items-center gap-2 text-gray-600">
                  <HiOutlineClipboardList className="text-[#709EB1] text-lg" />
                  <span>Title</span>
                </div>
                <div className="col-span-2 font-medium text-gray-800">
                  {meetingData?.title || <Skeleton />}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-4 items-center">
                <div className="col-span-1 font-semibold flex items-center gap-2 text-gray-600">
                  <HiOutlineCalendar className="text-[#709EB1] text-lg" />
                  <span>Date</span>
                </div>
                <div className="col-span-2 font-medium text-gray-800">
                  {meetingData?.date ? (
                    new Date(meetingData?.date).toLocaleDateString("en-GB")
                  ) : (
                    "N/A"
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-4 items-center">
                <div className="col-span-1 font-semibold flex items-center gap-2 text-gray-600">
                  <HiOutlineClock className="text-[#709EB1] text-lg" />
                  <span>Time</span>
                </div>
                <div className="col-span-2 font-medium text-gray-800">
                  {meetingData?.time || <Skeleton />}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-4 items-center">
                <div className="col-span-1 font-semibold flex items-center gap-2 text-gray-600">
                  <HiOutlineLocationMarker className="text-[#709EB1] text-lg" />
                  <span>Location</span>
                </div>
                <div className="col-span-2 font-medium text-gray-800">
                  {meetingData?.location || <Skeleton />}
                </div>
              </div>

              {meetLink && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-4 items-center">
                  <div className="col-span-1 font-semibold flex items-center gap-2 text-gray-600">
                    <HiOutlineLink className="text-[#709EB1] text-lg" />
                    <span>Meet Link</span>
                  </div>
                  <div className="col-span-2">
                    <a
                      href={meetLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-blue-600 hover:underline font-medium"
                    >
                      <HiOutlineLink className="text-[#709EB1]" />
                      Join Google Meet
                    </a>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-4 items-start">
                <div className="col-span-1 font-semibold flex items-center gap-2 text-gray-600">
                  <HiOutlineUser className="text-[#709EB1] text-lg" />
                  <span>Organizer</span>
                </div>
                <div className="col-span-2 font-medium text-gray-800">
                  {meetingData?.organizer?.name || <Skeleton />}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-4 items-start">
                <div className="col-span-1 font-semibold flex items-center gap-2 text-gray-600">
                  <HiOutlineUsers className="text-[#709EB1] text-lg" />
                  <span>Participants ({meetingData?.participants?.length || 0})</span>
                </div>
                <div className="col-span-2 font-medium text-gray-800">
                  {meetingData?.participants?.length > 0 ? (
                    <ul className="list-disc list-inside space-y-1">
                      {meetingData.participants.map((participant, index) => (
                        <li key={index}>{participant}</li>
                      ))}
                    </ul>
                  ) : (
                    <Skeleton />
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-4 items-start">
                <div className="col-span-1 font-semibold flex items-center gap-2 text-gray-600">
                  <HiOutlineDocumentText className="text-[#709EB1] text-lg" />
                  <span>Description</span>
                </div>
                <div className="col-span-2 font-medium text-gray-800">
                  <SanitizedHTML html={meetingData?.description || <Skeleton />} />
                </div>
              </div>

              {meetingData?.meetingType && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-4 items-center">
                  <div className="col-span-1 font-semibold flex items-center gap-2 text-gray-600">
                    <HiOutlineClipboardList className="text-[#709EB1] text-lg" />
                    <span>Meeting Type</span>
                  </div>
                  <div className="col-span-2 font-medium text-gray-800">
                    {meetingData?.meetingType}
                  </div>
                </div>
              )}

              {meetingData?.status && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-4 items-center">
                  <div className="col-span-1 font-semibold flex items-center gap-2 text-gray-600">
                    <HiOutlineClipboardList className="text-[#709EB1] text-lg" />
                    <span>Status</span>
                  </div>
                  <div className="col-span-2 font-medium text-gray-800">
                    {meetingData?.status}
                  </div>
                </div>
              )}

              {meetingData?.createdAt && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-4 items-center">
                  <div className="col-span-1 font-semibold flex items-center gap-2 text-gray-600">
                    <HiOutlineCalendar className="text-[#709EB1] text-lg" />
                    <span>Created At</span>
                  </div>
                  <div className="col-span-2 font-medium text-gray-800">
                    {new Date(meetingData?.createdAt).toLocaleString("en-GB")}
                  </div>
                </div>
              )}

              {meetingData?.updatedAt && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-4 items-center">
                  <div className="col-span-1 font-semibold flex items-center gap-2 text-gray-600">
                    <HiOutlineCalendar className="text-[#709EB1] text-lg" />
                    <span>Updated At</span>
                  </div>
                  <div className="col-span-2 font-medium text-gray-800">
                    {new Date(meetingData?.updatedAt).toLocaleString("en-GB")}
                  </div>
                </div>
              )}

            </div>
          )
        }
      </DialogContent>
    </Dialog>
  );
};

export default ViewMeetingDetails;
