import ClientLayout from "@/layouts/ClientLayout/ClientLayout";
import React from "react";

interface Props {
  children: React.ReactNode;
}

/** Focused exam layout: no profile sidebar or bottom nav to wander off to. */
const MockTestLayout: React.FC<Props> = ({ children }) => {
  return (
    <ClientLayout hideFooterOnMobile size="lg">
      <div className="flex! w-full! flex-col! py-2.5!">{children}</div>
    </ClientLayout>
  );
};

export default MockTestLayout;
