import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { User, Book, Hash, Phone, Mail, Lock, Shield, ImageIcon } from "lucide-react";
import { Toaster, toast } from "react-hot-toast";
import { publicApi } from "../../../services/api";

const Register = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [serverOtp, setServerOtp] = useState("");
  const [userData, setUserData] = useState({});
  const [requestingOtp, setRequestingOtp] = useState(false);

  const initialValues = {
    name: "",
    className: "",
    rollNumber: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
    profileImage: null,
    otp: "",
  };

  const validationSchema = Yup.object({
    name: Yup.string().required("Required"),
    className: Yup.string().required("Required"),
    rollNumber: Yup.string().required("Required"),
    phone: Yup.string()
      .matches(/^\+?[1-9]\d{9,11}$/, "Invalid phone number")
      .required("Phone number is required"),
    email: Yup.string().email("Invalid email").required("Required"),
    password: Yup.string().min(6, "Minimum 6 characters").required("Required"),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref("password")], "Passwords must match")
      .required("Required"),
    profileImage: Yup.mixed()
      .test("fileSize", "Image too large", (value) => {
        if (!value) return true; // Allow empty
        return value.size <= 5000000; // 5MB
      })
      .test("fileFormat", "Unsupported format", (value) => {
        if (!value) return true;
        return ["image/jpeg", "image/png", "image/jpg"].includes(value.type);
      }),
    otp: step === 3 ? Yup.string().required("OTP is required") : Yup.string(),
  });

  const handleFinalSubmit = async (values: any) => {
    try {
      const res = await publicApi.post(
        "/auth/verify-otp",
        { email: userData.email, otp: values.otp }
      );
      
      if (res.data.success) {
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("user_id", res.data.user._id);
        localStorage.setItem("user_type", "student");
        toast.success(res.data.message || "Registered successfully!");
        setTimeout(() => navigate("/dashboard"), 2000);
      }
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || "Invalid OTP"
      );
    }
  };

  const handleApiSubmit = async (values: any) => {
    try {
      const formData = new FormData();
      Object.keys(values).forEach((key: string) => {
        if (key === 'profileImage' && values[key]) {
          formData.append('profileImage', values[key]);
        } else if (values[key] !== null && values[key] !== undefined) {
          formData.append(key, values[key]);
        }
      });

      const res = await publicApi.post(
        "/auth/register",
        formData,
        { 
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );
      
      if (res.data.success) {
        setRequestingOtp(false);
        const otp = res.data.otp;
        // Show OTP in toast and alert for visibility
        toast.success(`OTP: ${otp} - Please check your email or use this OTP`, { duration: 8000 });
        setServerOtp(otp);
        setUserData(values);
        setStep(3);
      }
    } catch (err: any) {
      console.error("Registration error details:", err.response?.data);
      toast.error(
        err.response?.data?.message || "Registration failed!"
      );
    }
  };

  return (
    <div className='w-screen'>
      <div className="min-h-screen bg-gradient-to-br from-indigo-200 via-blue-100 to-cyan-200 flex items-center justify-center px-4">
      <Toaster />
      <div className="bg-white p-8 sm:p-10 rounded-2xl shadow-xl w-full max-w-md">
        <h2 className="text-3xl font-extrabold text-center text-gray-800 mb-6">
          Register — Step {step}/3
        </h2>

        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={(values) => {
            if (step === 1) {
              setStep(2);
            } else if (step === 2) {
              setRequestingOtp(true);
              handleApiSubmit(values); 
            } else {
              handleFinalSubmit(values); // OTP check
            }
          }}
        >
          {({ isSubmitting, validateForm, setFieldValue }) => (
            <Form className="space-y-5">
              {step === 1 && (
                <>
                  <SignupField icon={<User />} name="name" label="Name" />
                  <SignupField icon={<Book />} name="className" label="Class" />
                  <SignupField icon={<Hash />} name="rollNumber" label="Roll Number" />
                  <SignupField icon={<Phone />} name="phone" label="Phone Number" />
                  <div className="mb-4">
                    <label className="block text-gray-700 mb-1 font-medium">
                      Profile Image
                    </label>
                    <div className="relative">
                      <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                        <ImageIcon />
                      </div>
                      <input
                        type="file"
                        onChange={(event) => {
                          const file = event.currentTarget.files[0];
                          setFieldValue("profileImage", file);
                        }}
                        accept="image/*"
                        className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-2 focus:ring-2 focus:ring-blue-400 focus:outline-none transition"
                      />
                    </div>
                    <ErrorMessage name="profileImage" component="div" className="text-sm text-red-500 mt-1" />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
                      onClick={async () => {
                        const errs = await validateForm();
                        if (!Object.keys(errs).some((k) => ["name", "className", "rollNumber", "phone"].includes(k)))
                          setStep(2);
                      }}
                    >
                      Next
                    </button>
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <SignupField icon={<Mail />} name="email" label="Email" type="email" />
                  <SignupField icon={<Lock />} name="password" label="Password" type="password" />
                  <SignupField icon={<Lock />} name="confirmPassword" label="Confirm Password" type="password" />
                  <div className="flex justify-between">
                    <button
                      type="button"
                      className="bg-gray-300 text-gray-800 px-4 py-2 rounded hover:bg-gray-400"
                      onClick={() => setStep(1)}
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={requestingOtp}

                      className={`bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 ${requestingOtp ? "opacity-50 cursor-not-allowed " : ""}`}
                    >
                      {requestingOtp ? "Requesting OTP..." : "Register"}
                    </button>
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <SignupField icon={<Shield />} name="otp" label="Enter OTP" />
                  <div className="flex justify-between">
                    <button
                      type="button"
                      className="bg-gray-300 text-gray-800 px-4 py-2 rounded hover:bg-gray-400"
                      onClick={() => setStep(2)}
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
                    >
                      Verify
                    </button>
                  </div>
                </>
              )}

              <p className="text-sm text-center text-gray-600 mt-4">
                Already have an account?{" "}
                <Link to="/" className="text-blue-500 hover:underline">
                  Login
                </Link>
              </p>
            </Form>
          )}
        </Formik>
      </div>
    </div>
    </div>
  );
};

const SignupField = ({ icon, name, label, type = "text" }) => (
  <div>
    <label htmlFor={name} className="block text-gray-700 mb-1 font-medium">
      {label}
    </label>
    <div className="relative">
      <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">{icon}</div>
      <Field
        type={type}
        name={name}
        placeholder={label}
        className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-2 focus:ring-2 focus:ring-blue-400 focus:outline-none transition"
      />
    </div>
    <ErrorMessage name={name} component="div" className="text-sm text-red-500 mt-1" />
  </div>
);

export default Register;
