import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import api from "../../../services/api";
import { toast, Toaster } from "react-hot-toast";
import axios from "axios";
import type { Leave } from "../../../utils/types";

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


const EditLeave = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const leave: Leave | null = location.state?.leave || null;
  const [authorities, setAuthorities] = useState([]);

  useEffect(() => {
    if (!leave) {
      toast.error("Leave application not found");
      navigate("/my-leaves");
      return;
    }

    if (leave.status !== "Pending") {
      toast.error("You can only edit pending leave applications");
      navigate("/my-leaves");
      return;
    }

    const fetchAuthorities = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/authority/all");
        if (res.data.success) {
          setAuthorities(res.data.authorities);
        }
      } catch (err) {
        console.error("Failed to fetch authorities");
      }
    };
    fetchAuthorities();
  }, [leave, navigate]);

  if (!leave || leave.status !== "Pending") {
    return null;
  }

  const validationSchema = Yup.object({
    leaveType: Yup.string().required("Leave type is required"),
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

  const handleSubmit = async (values: any) => {
    try {
      const payload = {
        ...values,
        leaveType: values.leaveType === "Other" ? values.otherLeaveType : values.leaveType,
        toWhom: values.toWhom === "Other" ? values.otherAuthority : values.toWhom,
      };

      const response = await api.put(`/leaves/update/${leave.id || leave._id}`, payload);
      
      if (response.data.success) {
        toast.success("Leave application updated successfully!");
        navigate('/my-leaves');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to update leave application");
    }
  };

  const initialValues = {
    leaveType: leave.leaveType || "",
    otherLeaveType: "",
    fromDate: leave.fromDate ? new Date(leave.fromDate).toISOString().split('T')[0] : "",
    toDate: leave.toDate ? new Date(leave.toDate).toISOString().split('T')[0] : "",
    reason: leave.reason || "",
    toWhom: leave.toWhom || leave.authority || "",
    otherAuthority: "",
  };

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
            <span className="font-medium">Back to My Leaves</span>
          </button>

          <div className="bg-white rounded-3xl shadow-2xl p-8 sm:p-10">
            <h2 className="text-3xl font-extrabold text-gray-800 mb-8 text-center">
              Edit Leave Application
            </h2>

            <Formik
              initialValues={initialValues}
              validationSchema={validationSchema}
              onSubmit={handleSubmit}
            >
              {({ isSubmitting, values, setFieldValue }) => (
                <Form className="space-y-6">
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
                          className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-400 focus:outline-none bg-white transition-shadow"
                        />
                        <ErrorMessage name="fromDate" component="div" className="text-sm text-red-500 mt-1" />
                      </div>
                      <div>
                        <label className="block mb-2 font-medium text-gray-700">To Date</label>
                        <Field
                          type="date"
                          name="toDate"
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
                      <label className="block mb-2 font-medium text-gray-700">To Whom</label>
                      <Field
                        as="select"
                        name="toWhom"
                        className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-400 focus:outline-none bg-white transition-shadow"
                      >
                        <option value="">Select Authority</option>
                        {authorities.map((auth: any) => (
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

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-3 rounded-xl font-semibold text-lg hover:from-blue-600 hover:to-cyan-600 transition-all duration-200 transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                  >
                    {isSubmitting ? "Updating..." : "Update Application"}
                  </button>
                </Form>
              )}
            </Formik>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditLeave;

