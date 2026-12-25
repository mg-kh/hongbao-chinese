import axios from "axios";

/** The one axios instance for our API; `useBaseRequest` adds the token. */
const httpService = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BASE_API_URL,
});

export default httpService;
