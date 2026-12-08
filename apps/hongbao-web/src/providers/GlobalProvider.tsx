import PwaInstallPrompt from "@/components/PwaInstallPrompt/PwaInstallPrompt";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister/ServiceWorkerRegister";
import VidstackRejectionGuard from "@/components/VidstackRejectionGuard/VidstackRejectionGuard";
import React from "react";
import CustomClerkProvider from "@/providers/CustomClerkProvider";
import CustomMantineProvider from "@/providers/CustomMantineProvider";
import PwaInstallProvider from "@/providers/PwaInstallProvider";
import ReactQueryProvider from "@/providers/ReactQueryProvider";

interface Props {
  children: React.ReactNode;
}

const GlobalProvider: React.FC<Props> = ({ children }) => {
  return (
    <>
      <ReactQueryProvider>
        <CustomClerkProvider>
          <ServiceWorkerRegister />
          <VidstackRejectionGuard />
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
