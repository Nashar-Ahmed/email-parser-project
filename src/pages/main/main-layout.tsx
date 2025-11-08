import { Outlet } from 'react-router-dom';
import { AppSidebar } from '../../components/blocks/layout/app-sidebar';
import { UProfileMenu } from '../../components/blocks/u-profile-menu';
import { SidebarTrigger, useSidebar } from 'components/ui/sidebar';
import { useGetAccount } from 'features/profile/hooks/use-account';
import { PermissionsProvider } from 'providers/permission-provider';

export default function MainLayout() {
  const { open, isMobile } = useSidebar();
  const { data: user, isLoading: accountLoading } = useGetAccount();

  const getMarginClass = () => {
    if (isMobile) return 'ml-0';
    return open ? 'ml-[var(--sidebar-width)]' : 'ml-16';
  };

  const marginClass = getMarginClass();

  return (
    <PermissionsProvider user={user} isLoading={accountLoading}>
      <div className="flex w-full min-h-screen relative">
        <div className="absolute left-0 top-0 h-full">
          <AppSidebar />
        </div>

        <div
          className={`flex flex-col w-full h-full ${
            marginClass
          } transition-[margin-left] duration-300 ease-in-out`}
        >
          <div className="sticky bg-card z-20 top-0 border-b py-2 px-4 sm:px-6 md:px-8 flex justify-between items-center w-full">
            <div className="flex items-center">
              <SidebarTrigger className="pl-0" />
            </div>
            <div className="flex justify-between items-center gap-1 sm:gap-3 md:gap-8">
              <UProfileMenu />
            </div>
          </div>
          <div
            className={`flex h-full bg-surface p-4 sm:p-6 md:p-8 ${open && !isMobile ? 'w-[calc(100dvw-var(--sidebar-width))]' : 'w-full'}`}
          >
            <Outlet />
          </div>
        </div>
      </div>
    </PermissionsProvider>
  );
}
