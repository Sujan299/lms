import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { Mail, Lock } from "lucide-react";
import { toast } from "react-hot-toast";
import { publicApi } from "../../services/api";

interface LoginFormProps {
  title: string;
  subtitle?: string;
  loginEndpoint: string;
  onSuccess: (data: any) => void;
  redirectPath: string;
  showSignupLink?: boolean;
  signupPath?: string;
  showAdminLink?: boolean;
  adminPath?: string;
}

const LoginSchema = Yup.object().shape({
  email: Yup.string().email("Invalid email").required("Email is required"),
  password: Yup.string().min(6, "Password must be at least 6 characters").required("Password is required"),
});

export const LoginForm: React.FC<LoginFormProps> = ({
  title,
  subtitle = "Enter your credentials to access your account",
  loginEndpoint,
  onSuccess,
  redirectPath,
  showSignupLink = false,
  signupPath = "/signup",
  showAdminLink = false,
  adminPath = "/admin/login",
}) => {
  const handleSubmit = async (values: { email: string; password: string }, { setSubmitting }: any) => {
    try {
      const res = await publicApi.post(loginEndpoint, values);
      
      if (res.data.success) {
        localStorage.setItem("token", res.data.token);
        
        // Store user data based on response
        if (res.data.user) {
          localStorage.setItem("user_id", res.data.user._id);
          localStorage.setItem("user_type", "student");
        } else if (res.data.authority) {
          localStorage.setItem("authority_id", res.data.authority._id);
          localStorage.setItem("authority_name", res.data.authority.name);
          localStorage.setItem("user_type", "authority");
        } else if (res.data.admin) {
          localStorage.setItem("admin_id", res.data.admin._id);
          localStorage.setItem("user_type", "superadmin");
        }
        
        toast.success(res.data.message || "Login successful!");
        onSuccess(res.data);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Login failed!");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="bg-white p-8 sm:p-10 rounded-2xl shadow-xl w-full">
        <h2 className="text-3xl font-extrabold text-center text-gray-800 mb-2">
          {title}
        </h2>
        {subtitle && (
          <p className="text-center text-gray-600 mb-6 text-sm">
            {subtitle}
          </p>
        )}

        <Formik
          initialValues={{ email: "", password: "" }}
          validationSchema={LoginSchema}
          onSubmit={handleSubmit}
        >
          {({ isSubmitting }) => (
            <Form className="space-y-5">
              {/* Email Field */}
              <div>
                <label className="block text-gray-700 mb-1 font-medium">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Field
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-2 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 outline-none transition"
                  />
                </div>
                <ErrorMessage name="email" component="div" className="text-sm text-red-500 mt-1" />
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-gray-700 mb-1 font-medium">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Field
                    type="password"
                    name="password"
                    placeholder="••••••••"
                    className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-2 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 outline-none transition"
                  />
                </div>
                <ErrorMessage name="password" component="div" className="text-sm text-red-500 mt-1" />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-2.5 rounded-lg font-semibold hover:from-blue-600 hover:to-cyan-600 transition-all duration-200 transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Logging in..." : "Login"}
              </button>

              {/* Links */}
              <div className="flex flex-col gap-2 text-sm text-center text-gray-600">
                {showSignupLink && (
                  <p>
                    Don't have an account?{" "}
                    <a href={signupPath} className="text-blue-500 hover:underline font-medium">
                      Sign up
                    </a>
                  </p>
                )}
                {showAdminLink && (
                  <p>
                    Are you an admin?{" "}
                    <a href={adminPath} className="text-blue-500 hover:underline font-medium">
                      Admin Login
                    </a>
                  </p>
                )}
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default LoginForm;

