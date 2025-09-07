import { SpinnerIcon } from "./Icons";

export default function SubmitButton({
  loading,
  disabled,
  loadingText = "Loading...",
  children,
  ...props
}) {
  return (
    <button
      type="submit"
      disabled={loading || disabled}
      className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition duration-150 cursor-pointer"
      {...props}
    >
      {loading ? (
        <>
          <SpinnerIcon className="animate-spin -ml-1 mr-3 h-5 w-5" />
          {loadingText}
        </>
      ) : (
        children
      )}
    </button>
  );
}
