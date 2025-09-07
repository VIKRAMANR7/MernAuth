import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../apiInterceptor";

export default function Dashboard() {
  const [content, setContent] = useState("");

  async function fetchAdminData() {
    try {
      const { data } = api.get(`/api/v1/admin`, {
        withCredentials: true,
      });
      setContent(data.message);
    } catch (error) {
      toast.error(error.response.data.message);
    }
  }

  useEffect(() => {
    fetchAdminData();
  }, []);
  return <>{content && <div>{content}</div>}</>;
}
