import React, { useEffect, useState } from "react";
import Button from "@mui/material/Button";
import useEmpApplyLeave from "../../../../../../hooks/unisol/empLeave/useEmpApplyLeave";
import { styled } from "@mui/material/styles";
import { IoIosPaper } from "react-icons/io";
import {
  FaStickyNote,
  FaRupeeSign,
  FaFileInvoice,
  FaMapMarkerAlt,
  FaPaperclip,
  FaExclamationTriangle,
} from "react-icons/fa";
import Select from "react-select";

const VisuallyHiddenInput = styled("input")({
  clip: "rect(0 0 0 0)",
  clipPath: "inset(50%)",
  height: 1,
  overflow: "hidden",
  position: "absolute",
  whiteSpace: "nowrap",
  width: 1,
});

const ManageExpenseStationary = ({ formik, handleDataChange, foodLimit }) => {
  const [paymentType, setPaymentType] = useState("online");
  const {userForLeaveApply,userForApply} = useEmpApplyLeave();
  const [stationaryData, setStationaryData] = useState({
    itemName:"",
    description: "",
    amount: {
      cash: "",
      online: "",
    },
    billNumber: "",
    receipts: [],
    place: "",
    remark: "",
    applyTo: "",
    limitExceedExplanation: "",
  });

  useEffect(() => {
    handleDataChange(stationaryData);
  }, [stationaryData]);
    
    useEffect(() => {
        userForLeaveApply();
      }, []);
      console.log("userForApply",userForApply);


  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setStationaryData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
const renderError = (fieldName) => {
    return formik.touched[fieldName] && formik.errors[fieldName] ? (
      <div className="text-red-500 text-sm mt-1">
        {formik.errors[fieldName]}
      </div>
    ) : null;
  };

  const handleSelectChange = (event) => {
    const files = Array.from(event.currentTarget.files);
    const newPreviews = files?.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setStationaryData((prev) => ({
      ...prev,
      receipts: [...prev.receipts, ...newPreviews],
    }));
  };

  const handleDeleteImage = (index) => {
    setStationaryData((prev) => ({
      ...prev,
      receipts: prev.receipts.filter((_, i) => i !== index),
    }));
  };

  const handleAmountChange = (e) => {
    const { value } = e.target;
    setStationaryData((prev) => ({
      ...prev,
      amount: {
        ...prev.amount,
        [paymentType]: value === "" ? "" : parseFloat(value),
      },
    }));
  };

  return (
    <div className="pt-6 mt-2 pb-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
        <div className="grid grid-cols-3 items-center gap-4">
          <label className="text-lg font-semibold text-[#3b4a5a] flex items-center gap-2">
            <FaStickyNote className="text-blue-400" /> Item Name
          </label>
          <input
            type="text"
            placeholder="Enter Item Name"
            className="h-[40px] rounded-xl px-4 placeholder-gray-400 border border-gray-300 bg-gray-50 focus:bg-white focus:border-[#318bb1] focus:ring-2 focus:ring-[#b3d8ee] transition-all duration-200 shadow-sm hover:border-[#709EB1] outline-none col-span-2"
            name="itemName"
            value={stationaryData.itemName}
            onChange={handleInputChange}
          />
        </div>
        <div className="grid grid-cols-3 items-center gap-4">
          <label className="text-lg font-semibold text-[#3b4a5a] flex items-center gap-2">
            <FaStickyNote className="text-blue-400" /> Description Of Item
          </label>
          <textarea
            type="text"
            placeholder="Enter description"
            className="h-[80px] rounded-xl px-4 placeholder-gray-400 border border-gray-300 bg-gray-50 focus:bg-white focus:border-[#318bb1] focus:ring-2 focus:ring-[#b3d8ee] transition-all duration-200 shadow-sm hover:border-[#709EB1] outline-none col-span-2"
            name="description"
            value={stationaryData.description}
            onChange={handleInputChange}
          />
        </div>
        
        <div className="grid grid-cols-3 items-center gap-4">
          <label className="text-lg font-semibold text-[#3b4a5a] flex items-center gap-2">
            <FaRupeeSign className="text-yellow-600" /> Amount
          </label>
          <div className="col-span-2 flex items-center border border-gray-300 h-[40px] rounded-xl bg-gray-50 focus-within:bg-white focus-within:border-[#318bb1] focus-within:ring-2 focus-within:ring-[#b3d8ee] transition-all duration-200 shadow-sm hover:border-[#709EB1]">
            <div className="w-[90px] border-r border-gray-300 rounded-l-xl overflow-visible">
              <Select
                options={[
                  { label: "Online", value: "online" },
                  { label: "Cash", value: "cash" },
                ]}
                value={{ label: paymentType === "online" ? "Online" : "Cash", value: paymentType }}
                onChange={(option) => setPaymentType(option?.value || "online")}
                placeholder="Type"
                isClearable={false}
                menuPortalTarget={document.body}
                styles={{
                  container: (base) => ({ ...base, minWidth: 0, width: 90 }),
                  control: (base) => ({
                    ...base,
                    minHeight: 38,
                    height: 38,
                    borderRadius: "0.75rem 0 0 0.75rem",
                    borderColor: "transparent",
                    backgroundColor: "#f3f4f6",
                    boxShadow: "none",
                    "&:hover": { borderColor: "transparent", backgroundColor: "#f3f4f6" },
                  }),
                  singleValue: (base) => ({ ...base, fontSize: "0.875rem", color: "#374151" }),
                  menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                }}
              />
            </div>
            <input
              type="number"
              placeholder="0.00"
              className="flex-1 px-2 bg-transparent focus:outline-none rounded-r-xl no-spinner"
              name={paymentType}
              value={stationaryData.amount[paymentType]}
              onChange={handleAmountChange}
              onWheel={(e) => e.target.blur()}
            />
          </div>
        </div>
    
        <div className="grid grid-cols-3 items-center gap-4">
          <label className="text-lg font-semibold text-[#3b4a5a] flex items-center gap-2">
            <FaFileInvoice className="text-orange-500" /> Bill Number
          </label>
          <input
            type="text"
            placeholder="Enter bill number"
            className="h-[40px] rounded-xl px-4 placeholder-gray-400 border border-gray-300 bg-gray-50 focus:bg-white focus:border-[#318bb1] focus:ring-2 focus:ring-[#b3d8ee] transition-all duration-200 shadow-sm hover:border-[#709EB1] outline-none col-span-2"
            name="billNumber"
            value={stationaryData.billNumber}
            onChange={handleInputChange}
            onWheel={(e) => e.target.blur()}
          />
        </div>
        <div className="grid grid-cols-3 items-center gap-4">
          <label className="text-lg font-semibold text-[#3b4a5a] flex items-center gap-2">
            <FaMapMarkerAlt className="text-blue-500" /> Place
          </label>
          <input
            type="text"
            placeholder="Enter place"
            className="h-[40px] rounded-xl px-4 placeholder-gray-400 border border-gray-300 bg-gray-50 focus:bg-white focus:border-[#318bb1] focus:ring-2 focus:ring-[#b3d8ee] transition-all duration-200 shadow-sm hover:border-[#709EB1] outline-none col-span-2"
            name="place"
            value={stationaryData.place}
            onChange={handleInputChange}
          />
        </div>
              <div className="grid grid-cols-3 items-center gap-4">
          <label className="text-lg font-semibold text-[#3b4a5a] flex items-center gap-2">
            <FaStickyNote className="text-blue-400" /> Remark
          </label>
          <textarea
            type="text"
            placeholder="Enter remark"
            className="h-[80px] rounded-xl px-4 placeholder-gray-400 border border-gray-300 bg-gray-50 focus:bg-white focus:border-[#318bb1] focus:ring-2 focus:ring-[#b3d8ee] transition-all duration-200 shadow-sm hover:border-[#709EB1] outline-none col-span-2"
            name="remark"
            value={stationaryData.remark}
            onChange={handleInputChange}
          />
        </div>
        <div className="grid grid-cols-3 items-center gap-4">
          <label className="text-lg font-semibold text-[#3b4a5a] flex items-center gap-2">
            <FaPaperclip className="text-gray-500" /> Attach Receipt
          </label>
          <div className="col-span-2 flex space-x-4 items-center">
            <Button
              component="label"
              sx={{
                backgroundColor: "#A9C8F178",
                color: "#004096",
                border: 1,
                borderRadius: 2,
                fontWeight: 600,
                boxShadow: 1,
                "&:hover": { backgroundColor: "#b3d8ee" },
              }}
              className="w-[110px] h-[40px] px-2 rounded-xl !border-solid transition-all duration-200"
            >
              Upload
              <VisuallyHiddenInput
                type="file"
                accept="image/*"
                onChange={handleSelectChange}
                name="receipt"
              />
            </Button>
            <div className="flex flex-wrap gap-2">
              {stationaryData.receipts.map((receipt, index) => (
                <div key={index} className="relative group">
                  <img
                    src={receipt.preview}
                    alt="Receipt Preview"
                    className="w-12 h-12 rounded-lg border border-gray-300 object-cover shadow group-hover:opacity-80 transition-all duration-200"
                  />
                  <button
                    type="button"
                    className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full text-xs shadow hover:bg-red-700 transition-all duration-200"
                    onClick={() => handleDeleteImage(index)}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            {formik.touched.expenseDetails?.receipts && formik.errors.expenseDetails?.receipts && (
              <div className="text-sm text-red-600 font-medium mt-2 animate-pulse">
                {formik.errors.expenseDetails.receipts}
              </div>
            )}
          </div>
        </div>


<div className="grid grid-cols-3 items-center gap-4">
          <label className="text-lg font-semibold text-[#3b4a5a] col-span-1 flex items-center gap-2">
                      <IoIosPaper className="text-indigo-500" /> Apply to HR 
                    </label>
          <div className="col-span-2">
            <Select
              options={userForApply?.map((hr) => ({ label: hr.fullName, value: hr._id }))}
              value={
                stationaryData.applyTo
                  ? {
                      label: userForApply?.find((hr) => hr._id === stationaryData.applyTo)?.fullName || "",
                      value: stationaryData.applyTo,
                    }
                  : null
              }
              onChange={(option) =>
                setStationaryData((prev) => ({
                  ...prev,
                  applyTo: option?.value || "",
                }))
              }
              placeholder="Select HR Name"
              isClearable
              menuPortalTarget={document.body}
              styles={{
                container: (base) => ({ ...base, minWidth: 150 }),
                control: (base) => ({
                  ...base,
                  minHeight: 40,
                  borderRadius: "0.75rem",
                  borderColor: "#d1d5db",
                  "&:hover": { borderColor: "#709EB1" },
                }),
                menuPortal: (base) => ({ ...base, zIndex: 9999 }),
              }}
            />
            {renderError("applyTo")}
          </div>
        </div>
            {foodLimit?.islimitExceeded && (
          <>
            <div className="text-red-500 font-semibold flex justify-center mt-4 mb-2 text-lg">
              ***Limit Exceeded***
            </div>
            <div className="grid grid-cols-3 items-start gap-4 mb-4">
              <label className="text-lg font-semibold text-[#3b4a5a] flex items-center gap-2">
                <FaExclamationTriangle className="text-red-500" /> Limit Exceed
                Explanation
              </label>
              <textarea
                placeholder="Provide an explanation for exceeding the limit"
                className="h-[80px] rounded-xl px-4 py-2 border border-red-500 bg-gray-50 focus:bg-white focus:border-red-600 focus:ring-2 focus:ring-red-200 transition-all duration-200 shadow-sm outline-none resize-none col-span-2"
                name="limitExceedExplanation"
                value={stationaryData.limitExceedExplanation}
                onChange={handleInputChange}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ManageExpenseStationary;
