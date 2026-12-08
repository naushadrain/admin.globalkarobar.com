import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import type { ILoginForm } from "../../interface/global.interface";
import { useLogin } from "../../hooks/useAuth";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Link } from "react-router-dom";

const LoginSchema = Yup.object().shape({
    username: Yup.string()
        .required("Username is required"),
    password: Yup.string()
        .min(6, "Password must be at least 6 characters")
        .required("Password is required"),
});

export default function LoginPage() {
    const [showPassword, setShowPassword] = useState(false);
    const { mutate: login, isPending: isLoggingIn } = useLogin();

    const initialValues: ILoginForm = {
        username: "",
        password: "",
    };

    const handleSubmit = (values: ILoginForm) => {
        login({
            ...values,
            loginType: "admin",
        });
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-linear-to-br from-orange-50 via-white to-orange-50">
            <div className="w-full max-w-md mx-4">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16  rounded-2xl mb-4 shadow-lg">
                        <img src="https://globalkarobar.com.np/public/uploads/all/mcJhC3tuAbtC6GZKF1e5JZYqUMKPFHdPKCut9gat.png" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-1">
                        Global Karobar
                    </h1>
                    <p className="text-sm text-gray-500">Admin Panel</p>
                </div>

                {/* Card */}
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
                    <h2 className="text-xl font-semibold text-gray-900 mb-6">
                        Sign in to your account
                    </h2>

                    <Formik
                        initialValues={initialValues}
                        validationSchema={LoginSchema}
                        onSubmit={handleSubmit}
                    >
                        {({ errors, touched }) => (
                            <Form className="space-y-5">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Username
                                    </label>
                                    <Field
                                        type="text"
                                        name="username"
                                        placeholder="username"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition"
                                    />
                                    {errors.username && touched.username && (
                                        <p className="text-sm text-red-500 mt-1">{errors.username}</p>
                                    )}
                                </div>

                                {/* Password */}
                                {/* Password */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Password
                                    </label>

                                    <div className="relative">
                                        <Field
                                            type={showPassword ? "text" : "password"}
                                            name="password"
                                            placeholder="Your password"
                                            autoComplete="off"
                                            className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition"
                                        />

                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
                                        >
                                            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                        </button>
                                    </div>

                                    {errors.password && touched.password && (
                                        <p className="text-sm text-red-500 mt-1">{errors.password}</p>
                                    )}
                                </div>
                                <div className="flex justify-end">
                                    <Link to="/forget-password" className="text-sm text-orange-600 font-semibold hover:text-orange-800 transition">Forgot Password?</Link>
                                </div>


                                {/* Submit */}
                                <button
                                    type="submit"
                                    disabled={isLoggingIn}
                                    className="cursor-pointer w-full py-3 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-lg transition shadow-lg shadow-orange-500/20 disabled:bg-orange-400 disabled:cursor-not-allowed"
                                >
                                    {isLoggingIn ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                            </svg>
                                            <span>Loading...</span>
                                        </span>
                                    ) : (
                                        "Login"
                                    )}
                                </button>
                            </Form>
                        )}
                    </Formik>
                </div>

                <p className="mt-6 text-center text-xs text-gray-500">
                    © {new Date().getFullYear()} Global Karobar. All rights reserved.
                </p>
            </div>
        </div>
    );
}
