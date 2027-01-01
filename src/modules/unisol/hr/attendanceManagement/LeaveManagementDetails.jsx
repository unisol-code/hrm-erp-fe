import Box from "@mui/material/Box";
import { Tab, useMediaQuery } from "@mui/material";
import { TabContext } from "@mui/lab";
import { TabList } from "@mui/lab";
import { TabPanel } from "@mui/lab";
import { useState } from "react";
import CalenderLeaves from "./Components/CalenderLeaves";
import StatusApproval from "./Components/StatusApproval";
import HolidayList from "./Components/HolidayList";
import TeamLeaves from "./Components/TeamLeaves";
import BreadCrumb from "../../../../components/BreadCrumb";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import LeaveSummary from "./Components/LeaveSummary";

const LeaveManagementDetails = () => {
  const [value, setValue] = useState("2");
  const isEmployeeLogin = sessionStorage.getItem("isEmployeeLogin");
  
  // Screen size check for responsive tabs
  const isSmallScreen = useMediaQuery("(max-width: 900px)");

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  return (
    <div className="min-h-screen flex flex-col w-full pt-0 px-0 sm:pt-0 sm:px-0">
      {isEmployeeLogin ? (
        <BreadCrumb
          linkText={[
            { text: "Dashboard", href: "/EmployeeDashboard" },
            { text: "View Leave Status" },
          ]}
        />
      ) : (
        <BreadCrumb
          linkText={[
            { text: "Attendance Management", href: "/attendenceDashboard" },
            { text: "Leave Management", href: "/leaveManagement" },
            { text: "Leave Details" },
          ]}
        />
      )}
      <Box sx={{ width: "100%", typography: "body1" }}>
        <TabContext value={value}>
          
          {/* ================= UPDATED RESPONSIVE TAB LIST ================= */}
          <Box
            sx={{
              width: "100%",
              borderBottom: 1,
              borderColor: "divider",
              borderRadius: 4,
              backgroundColor: "white",
              marginBottom: 2,
              overflow: "hidden", // Prevents border-radius breaking on scroll
            }}
          >
            <TabList
              onChange={handleChange}
              variant="scrollable"
              scrollButtons="auto"
              allowScrollButtonsMobile
              centered={!isSmallScreen} // Centered only on desktop, scrollable on mobile
              sx={{
                minHeight: "48px",
                "& .MuiTabs-indicator": {
                  height: "4px",
                  borderRadius: "6px 6px 0 0",
                  background: "linear-gradient(90deg, #6a11cb 0%, #2575fc 100%)",
                  transition: "all 0.3s",
                },
                "& .Mui-selected": {
                  color: "#2575fc",
                  fontWeight: "bold",
                },
                "& .MuiTabs-scroller": {
                  "&::-webkit-scrollbar": { height: 4 },
                  "&::-webkit-scrollbar-thumb": { backgroundColor: "#ccc", borderRadius: 2 },
                },
              }}
            >
              <Tab 
                label="Calendar" 
                value="1" 
                sx={{ 
                  flex: isSmallScreen ? "0 0 auto" : 1,
                  minWidth: "max-content",
                  flexShrink: 0,
                  whiteSpace: "nowrap",
                  textTransform: "none",
                  px: { xs: 2, sm: 3 },
                  fontSize: { xs: "0.875rem", sm: "1rem" },
                }} 
              />
              <Tab
                label={isSmallScreen ? "Status" : "Status & Approval"}
                value="2"
                sx={{ 
                  flex: isSmallScreen ? "0 0 auto" : 1,
                  minWidth: "max-content",
                  flexShrink: 0,
                  whiteSpace: "nowrap",
                  textTransform: "none",
                  px: { xs: 2, sm: 3 },
                  fontSize: { xs: "0.875rem", sm: "1rem" },
                }}
              />
              <Tab
                label={isSmallScreen ? "Summary" : "Leave Summary"}
                value="3"
                sx={{ 
                  flex: isSmallScreen ? "0 0 auto" : 1,
                  minWidth: "max-content",
                  flexShrink: 0,
                  whiteSpace: "nowrap",
                  textTransform: "none",
                  px: { xs: 2, sm: 3 },
                  fontSize: { xs: "0.875rem", sm: "1rem" },
                }}
              />
              <Tab
                iconPosition="start"
                label={isSmallScreen ? "Holidays" : "Holidays List"}
                value="4"
                sx={{ 
                  flex: isSmallScreen ? "0 0 auto" : 1,
                  minWidth: "max-content",
                  flexShrink: 0,
                  whiteSpace: "nowrap",
                  textTransform: "none",
                  px: { xs: 2, sm: 3 },
                  fontSize: { xs: "0.875rem", sm: "1rem" },
                }}
              />
              <Tab
                label={isSmallScreen ? "Team" : "Team Leaves"}
                value="5"
                sx={{ 
                  flex: isSmallScreen ? "0 0 auto" : 1,
                  minWidth: "max-content",
                  flexShrink: 0,
                  whiteSpace: "nowrap",
                  textTransform: "none",
                  px: { xs: 2, sm: 3 },
                  fontSize: { xs: "0.875rem", sm: "1rem" },
                }}
              />
            </TabList>
          </Box>
          {/* ================= UPDATED RESPONSIVE TAB LIST END ================= */}

          <TabPanel style={{ padding: 0 }} value="1">
            <CalenderLeaves />
          </TabPanel>
          <TabPanel style={{ padding: 0 }} value="2">
            <StatusApproval />
          </TabPanel>
          <TabPanel style={{ padding: 0 }} value="3">
            <LeaveSummary />
          </TabPanel>
          <TabPanel style={{ padding: 0 }} value="4">
            <HolidayList />
          </TabPanel>
           <TabPanel style={{ padding: 0 }} value="5">
            <TeamLeaves />
          </TabPanel>
        </TabContext>
      </Box>
    </div>
  );
};

export default LeaveManagementDetails;