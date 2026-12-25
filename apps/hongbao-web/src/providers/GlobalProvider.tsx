import AuthStateReset from "@/components/AuthStateReset/AuthStateReset";
import PwaInstallPrompt from "@/components/PwaInstallPrompt/PwaInstallPrompt";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister/ServiceWorkerRegister";
import React from "react";
import CustomClerkProvider from "@/providers/CustomClerkProvider";
import CustomMantineProvider from "@/providers/CustomMantineProvider";
import PwaInstallProvider from "@/providers/PwaInstallProvider";
import ReactQueryProvider from "@/providers/ReactQueryProvider";

interface Props {
  locale: string;
  children: React.ReactNode;
}

const GlobalProvider: React.FC<Props> = ({ locale, children }) => {
  return (
    <>
      <ReactQueryProvider>
        <CustomClerkProvider locale={locale}>
          <AuthStateReset />
          <ServiceWorkerRegister />
          <CustomMantineProvider>
            <PwaInstallProvider>
              <PwaInstallPrompt />
              {children}
            </PwaInstallProvider>
          </CustomMantineProvider>
        </CustomClerkProvider>
      </ReactQueryProvider>
    </>
  );
};

export default GlobalProvider;
