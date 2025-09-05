import { AxiosError } from "axios";

const isAxiosErrorLike = (err: unknown): err is AxiosError<{ detail?: string }> => {
  return typeof err === "object" && err !== null && "isAxiosError" in err;
};

export const resolveAxiosError = (error: unknown): string => {
  if (isAxiosErrorLike(error)) {
    const detail = error.response?.data?.detail;
    return detail ?? error.message ?? "An error occurred";
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "An error occurred";
};
