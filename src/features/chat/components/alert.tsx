import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertContext } from "@/providers/alert/context";
// import { cva } from "class-variance-authority";
import { useContext } from "react";

// const customAlert = cva("", {
//   variants: {
//     variant: {
//       success: "bg-green",
//     },
//   },
// });

export const CustomAlert = () => {
  const alert = useContext(AlertContext);

  if (alert && alert.show) {
    return (
      <Alert className="">
        <AlertTitle>{alert?.title}</AlertTitle>
        <AlertDescription>{alert?.description}</AlertDescription>
      </Alert>
    );
  }
  return null;
};
