import React, { useEffect, useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import api from "../../../services/api";
import { toast, Toaster } from "react-hot-toast";
import { useNavigate } from 'react-router-dom';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { publicApi } from "../../../services/api";
import type { User } from "../../../utils/types";

const leaveTypes = [
  "Emergency Leave",
  "Medical Leave",
  "Maternity/Paternity Leave",
  "Family Leave",
  "Examination Leave",
  "Academic Leave",
  "Casual Leave",
  "Festival Leave",
  "Vacation Leave",
  "Project/Research Leave",
];

const ApplyLeave = () => {
  const navigate = useNavigate();
  const [userData, setUserData] = useState<User | null>(null);
  const [authorities, setAuthorities] = useState<any[]>([]);
  const [documentFile, setDocumentFile] = useState<File | null>(null);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
      const res = await api.get("/auth/me");
      if (res.data.success) {
        console.log("Fetched user data:", res.data.user);
        setUserData(res.data.user);
      }
    } catch (err: any) {
      if (err.response?.status === 401) {
        navigate("/login");
      } else {
        toast.error("Failed to fetch user data");
      }
    }
    };
    fetchUserData();
  }, []);

  useEffect(() => {
    const fetchAuthorities = async () => {
      try {
        const res = await publicApi.get("/authority/all");
        if (res.data.success) {
          setAuthorities(res.data.authorities);
        }
      } catch (err) {
        console.error("Failed to fetch authorities:", err);
      }
    };
    fetchAuthorities();
  }, []);

  const handleSubmit = async (values: any, { setSubmitting }: any) => {
    try {
      if (!userData) {
        toast.error("User data not available");
        return;
      }
      let docData: any = undefined;
      if (documentFile) {
        const toBase64 = (file: File) => new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve((reader.result as string).split(',')[1]);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        const base64 = await toBase64(documentFile);
        docData = {
          name: documentFile.name,
          type: documentFile.type,
          data: base64
        };
      }
      const code = "123456";
      // alert(`Your confirmation code is: ${code}`);
      
      // const enteredCode = prompt("Please enter the confirmation code:");
      
      // if (!enteredCode || enteredCode.trim() !== code) {
      //   toast.error("Invalid confirmation code");
      //   return;
      // }

      const payload = {
        name: userData.name,
        className: userData.className,
        rollNumber: userData.rollNumber,
        ...values,
        leaveType: values.leaveType === "Other" ? values.otherLeaveType : values.leaveType,
        toWhom: values.toWhom === "Other" ? values.otherAuthority : values.toWhom,
        confirmationCode: code,
        document: docData,
      };

      const response = await api.post("/leaves/apply", payload);
      
      if (response.data.success) {
        toast.success("Leave application submitted successfully!");
        navigate('/my-leaves');
      }
    } catch (err: any) {
      console.error('Submit error:', err);
      if (err.response?.status === 401) {
        navigate("/login");
      } else {
        toast.error(err.response?.data?.message || "Failed to apply for leave");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const validationSchema = Yup.object({
    leaveType: Yup.string ().required("Leave type is required"),
    otherLeaveType: Yup.string().when("leaveType", {
      is: "Other",
      then: (schema) => schema.required("Please specify leave type"),
      otherwise: (schema) => schema.notRequired(),
    }),
    fromDate: Yup.date().required("From date is required"),
    toDate: Yup.date()
      .min(Yup.ref("fromDate"), "To date can't be before from date")
      .required("To date is required"),
    reason: Yup.string().required("Reason is required"),
    toWhom: Yup.string().required("Please select authority"),
    otherAuthority: Yup.string().when("toWhom", {
      is: "Other",
      then: (schema) => schema.required("Please specify authority"),
      otherwise: (schema) => schema.notRequired(),
    }),
  });

  const initialValues = {
    name: userData?.name || "",
    className: userData?.className || "",
    rollNumber: userData?.rollNumber || "",
    leaveType: "",
    otherLeaveType: "",
    fromDate: "",
    toDate: "",
    reason: "",
    toWhom: "",
    otherAuthority: "",
  };

  if (!userData) {
    return <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
    </div>;
  }

  return (
    <div className='w-screen'>
      <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-blue-50 to-cyan-100">
        <Toaster />
        <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
          <button
            onClick={() => navigate(-1)}
            className="group mb-6 flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors duration-200"
          >
            <ArrowLeftIcon className="w-5 h-5 transform group-hover:-translate-x-1 transition-transform duration-200" />
            <span className="font-medium">Back to Dashboard</span>
          </button>

          <div className="bg-white rounded-3xl shadow-2xl p-8 sm:p-10">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-extrabold text-gray-800 mb-2">
                Apply for Leave
              </h2>
              <p className="text-gray-600">Fill in the details below to submit your leave application</p>
            </div>

            <Formik
              initialValues={initialValues}
              validationSchema={validationSchema}
              enableReinitialize
              onSubmit={handleSubmit}
            >
              {({ isSubmitting, values, setFieldValue }) => (
                <Form className="space-y-6">
                  <div className="bg-gray-50 rounded-2xl p-6 space-y-4">
                    <h3 className="text-lg font-semibold text-gray-700 mb-4">Personal Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">Name</label>
                        <div className="w-full px-4 py-2.5 bg-gray-100 rounded-xl text-gray-700">
                          {userData.name}
                        </div>
                      </div>
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">Class</label>
                        <div className="w-full px-4 py-2.5 bg-gray-100 rounded-xl text-gray-700">
                          {userData.className}
                        </div>
                      </div>
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">Roll Number</label>
                        <div className="w-full px-4 py-2.5 bg-gray-100 rounded-xl text-gray-700">
                          {userData.rollNumber}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-2xl p-6 space-y-4">
                    <h3 className="text-lg font-semibold text-gray-700 mb-4">Leave Details</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">Leave Type</label>
                        <Field
                          as="select"
                          name="leaveType"
                          className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-400 focus:outline-none bg-white transition-shadow"
                        >
                          <option value="">Select Leave Type</option>
                          {leaveTypes.map((type) => (
                            <option key={type} value={type}>{type}</option>
                          ))}
                        </Field>
                        <ErrorMessage name="leaveType" component="div" className="text-sm text-red-500 mt-1" />
                        {values.leaveType === "Other" && (
                          <div className="mt-3">
                            <Field
                              type="text"
                              name="otherLeaveType"
                              className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-400 focus:outline-none bg-white transition-shadow"
                              placeholder="Specify your leave type"
                            />
                            <ErrorMessage name="otherLeaveType" component="div" className="text-sm text-red-500 mt-1" />
                          </div>
                        )}
                      </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
  <div>
    <label className="block mb-2 font-medium text-gray-700">From Date</label>
    <Field
      type="date"
      name="fromDate"
      min={new Date().toISOString().split("T")[0]} 
      className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-400 focus:outline-none bg-white transition-shadow"
      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedDate = e.target.value;
        setFieldValue("fromDate", selectedDate);

        if (values.toDate && new Date(values.toDate) <= new Date(selectedDate)) {
          setFieldValue("toDate", "");
        }
      }}
    />
    <ErrorMessage name="fromDate" component="div" className="text-sm text-red-500 mt-1" />
  </div>

  <div>
    <label className="block mb-2 font-medium text-gray-700">To Date</label>
    <Field
      type="date"
      name="toDate"
      min={
        values.fromDate
          ? (() => {
              const nextDay = new Date(values.fromDate);
              nextDay.setDate(nextDay.getDate() + 1);
              return nextDay.toISOString().split("T")[0];
            })()
          : new Date().toISOString().split("T")[0]
      }
      className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-400 focus:outline-none bg-white transition-shadow"
    />
    <ErrorMessage name="toDate" component="div" className="text-sm text-red-500 mt-1" />
  </div>
</div>


                      <div>
                        <label className="block mb-2 font-medium text-gray-700">Reason for Leave</label>
                        <Field
                          as="textarea"
                          name="reason"
                          rows={4}
                          className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-400 focus:outline-none bg-white transition-shadow"
                          placeholder="Please provide detailed reason for your leave..."
                        />
                        <ErrorMessage name="reason" component="div" className="text-sm text-red-500 mt-1" />
                      </div>

                      <div>
                        <label className="block mb-2 font-medium text-gray-700">Supporting Document (Optional)</label>
                        <input
                          type="file"
                          accept=".jpg,.jpeg,.png,.pdf,.doc,.docx,.png,.webp,.txt"
                          onChange={e => setDocumentFile(e.target.files?.[0] || null)}
                          className="border border-gray-300 rounded-xl px-4 py-2 bg-white focus:ring-2 focus:ring-blue-400 focus:outline-none"
                        />
                        {documentFile && (
                          <div className="text-xs mt-2 text-gray-500">Selected: {documentFile.name}</div>
                        )}
                      </div>

                      <div>
                        <label className="block mb-2 font-medium text-gray-700">To Whom</label>
                        <Field
                          as="select"
                          name="toWhom"
                          className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-400 focus:outline-none bg-white transition-shadow"
                        >
                          <option value="">Select Authority</option>
                          {authorities.map((auth) => (
                            <option key={auth.name} value={auth.name}>
                              {auth.name} ({auth.role})
                            </option>
                          ))}
                          <option value="Other">Other</option>
                        </Field>
                        <ErrorMessage name="toWhom" component="div" className="text-sm text-red-500 mt-1" />
                        
                        {values.toWhom === "Other" && (
                          <div className="mt-3">
                            <Field
                              type="text"
                              name="otherAuthority"
                              className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-400 focus:outline-none bg-white transition-shadow"
                              placeholder="Specify authority name"
                            />
                            <ErrorMessage name="otherAuthority" component="div" className="text-sm text-red-500 mt-1" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="pt-4">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-3 rounded-xl font-semibold text-lg hover:from-blue-600 hover:to-cyan-600 transition-all duration-200 transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <span className="flex items-center justify-center">
                          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Submitting...
                        </span>
                      ) : (
                        "Submit Application"
                      )}
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplyLeave;