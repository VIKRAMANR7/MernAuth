import axios from "axios";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { CheckIcon, CrossIcon, ExclamationIcon } from "../components/Icons";
import Loading from "../components/Loading";
import { server } from "../main";

const VerificationStatus = {
  LOADING: "loading",
  SUCCESS: "success",
  ERROR: "error",
};

const ErrorTypes = {
  TOKEN_ALREADY_USED: "TOKEN_ALREADY_USED",
  USER_ALREADY_EXISTS: "USER_ALREADY_EXISTS",
  TOKEN_EXPIRED_OR_INVALID: "TOKEN_EXPIRED_OR_INVALID",
  MISSING_TOKEN: "MISSING_TOKEN",
  UNKNOWN_ERROR: "UNKNOWN_ERROR",
};

const getErrorConfig = (errorType) => {
  const configs = {
    [ErrorTypes.TOKEN_ALREADY_USED]: {
      icon: <ExclamationIcon className="h-8 w-8 text-yellow-600" />,
      bgColor: "bg-yellow-100",
      textColor: "text-yellow-800",
      title: "Already Verified",
      showLoginLink: true,
    },
    [ErrorTypes.USER_ALREADY_EXISTS]: {
      icon: <ExclamationIcon className="h-8 w-8 text-blue-600" />,
      bgColor: "bg-blue-100",
      textColor: "text-blue-800",
      title: "Account Exists",
      showLoginLink: true,
    },
    [ErrorTypes.TOKEN_EXPIRED_OR_INVALID]: {
      icon: <CrossIcon className="h-8 w-8 text-red-600" />,
      bgColor: "bg-red-100",
      textColor: "text-red-800",
      title: "Verification Failed",
      showRegisterLink: true,
      note: "Verification links expire after 5 minutes for security reasons",
    },
    [ErrorTypes.MISSING_TOKEN]: {
      icon: <CrossIcon className="h-8 w-8 text-red-600" />,
      bgColor: "bg-red-100",
      textColor: "text-red-800",
      title: "Error",
      showRegisterLink: true,
    },
  };

  return configs[errorType] || configs[ErrorTypes.UNKNOWN_ERROR];
};

export default function Verify() {
  const [status, setStatus] = useState(VerificationStatus.LOADING);
  const [message, setMessage] = useState("");
  const [errorType, setErrorType] = useState(null);
  const { token } = useParams();

  useEffect(() => {
    const verifyUser = async () => {
      try {
        const { data } = await axios.post(`${server}/api/v1/verify/${token}`);
        setStatus(VerificationStatus.SUCCESS);
        setMessage(data.message);
      } catch (error) {
        const errorData = error.response?.data;
        setStatus(VerificationStatus.ERROR);
        setMessage(errorData?.message || "Verification failed");
        setErrorType(errorData?.errorType || ErrorTypes.UNKNOWN_ERROR);
      }
    };

    verifyUser();
  }, [token]);

  if (status === VerificationStatus.LOADING) {
    return <Loading />;
  }

  const errorConfig =
    status === VerificationStatus.ERROR ? getErrorConfig(errorType) : null;

  return (
    <AuthLayout>
      <div className="text-center">
        {status === VerificationStatus.SUCCESS ? (
          <>
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
              <CheckIcon className="h-10 w-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Verification Successful!
            </h2>
            <p className="text-gray-600 mb-6">{message}</p>
            <Link
              to="/login"
              className="inline-block bg-indigo-600 text-white px-6 py-3 rounded-md hover:bg-indigo-700 transition duration-150 font-medium"
            >
              Go to Login
            </Link>
          </>
        ) : (
          <>
            <div
              className={`mx-auto flex items-center justify-center h-16 w-16 rounded-full ${errorConfig.bgColor} mb-4`}
            >
              {errorConfig.icon}
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{errorConfig.title}</h2>
            <p className={`${errorConfig.textColor} mb-6`}>{message}</p>

            <div className="space-y-3">
              {errorConfig.showLoginLink && (
                <Link
                  to="/login"
                  className="inline-block bg-indigo-600 text-white px-6 py-3 rounded-md hover:bg-indigo-700 transition duration-150 font-medium w-full"
                >
                  Go to Login
                </Link>
              )}

              {errorConfig.showRegisterLink && (
                <Link
                  to="/register"
                  className="inline-block bg-indigo-600 text-white px-6 py-3 rounded-md hover:bg-indigo-700 transition duration-150 font-medium w-full"
                >
                  Register Again
                </Link>
              )}

              {errorConfig.note && (
                <p className="text-sm text-gray-500 mt-2">{errorConfig.note}</p>
              )}
            </div>
          </>
        )}
      </div>
    </AuthLayout>
  );
}
