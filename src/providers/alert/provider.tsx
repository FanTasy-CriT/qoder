import React, { useMemo, useState } from "react";
import { AlertContext } from "./context";
import type { LucideIcon } from "lucide-react";

export const AlertProvider = ({ children }: { children: React.ReactNode }) => {
  const [show, setShow] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState<LucideIcon | null>(null);

  const handleShow = (value: boolean) => {
    setShow(value);
  };

  const handleAlertComponents = (
    title: string,
    description: string,
    icon: LucideIcon
  ) => {
    setTitle(title);
    setDescription(description);
    setIcon(icon);
  };

  const alertValues = useMemo(
    () => ({
      show,
      title,
      description,
      icon,
      handleShow,
      handleAlertComponents,
    }),
    [show, title, description, icon]
  );

  return (
    <AlertContext.Provider value={alertValues}>
      {children}
    </AlertContext.Provider>
  );
};
