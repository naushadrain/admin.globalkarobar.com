import { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { Navigate, Route, Routes } from 'react-router-dom';
import AdminNavbar from './components/AdminNavbar';
import Sidebar from './components/Sidebar';
import { TOKEN_NAME, USER_ROLE } from './constant/constant';
import { UseAuth } from './context/AuthContext';
import type { IRouteItem } from './interface/global.interface';
import { adminRoutes, homeRoutes, wholesalerRoutes } from './routes/routes';
import { decodeToken } from './utils/validateToken';

function App() {
  const [isFullWidth, setIsFullWidth] = useState(true);
  const { loading } = UseAuth();
  if (loading) {
    return null;
  }

  const user = decodeToken(localStorage.getItem(TOKEN_NAME) || "");
  const isLogin = user?.id && user?.role
  const isAdmin = [
    USER_ROLE.SUPERADMIN,
  ].includes(user?.role as string);

  const isWholesaler = [
    USER_ROLE.WHOLESALER,
    USER_ROLE.MANUFACTURER,
    USER_ROLE.IMPORTER,
    USER_ROLE.ADMIN
  ].includes(user?.role as string);
  const getRoutes = (allRoutes: IRouteItem[]): React.ReactNode[] => {
    const routes: React.ReactNode[] = [];
    allRoutes.forEach((route) => {
      if (route.collapse) {
        routes.push(...getRoutes(route.collapse));
      } else if (route.route && route.component) {
        routes.push(
          <Route
            path={route.route}
            element={route.component}
            key={route.key}
          />
        );
      }
    });

    return routes;
  };


  return (
    <>
      {isLogin ? (
        <div className="flex-none md:flex h-screen">
          <Sidebar width={isFullWidth} />
          <div className="flex flex-col flex-1">
            <div className="flex-1 bg-[white] overflow-auto">
              <AdminNavbar setIsFullWidth={setIsFullWidth} isFullWidth={isFullWidth} />
              <div className="">
                <div className={`p-${"4"}`}>
                  {isAdmin &&
                    <Routes>
                      {getRoutes(adminRoutes)}
                      <Route path="*" element={<Navigate to="/dashboard" />} />
                    </Routes>
                  }
                  {isWholesaler &&
                    <Routes>
                      {getRoutes(wholesalerRoutes)}
                      <Route path="*" element={<Navigate to="/dashboard" />} />
                    </Routes>
                  }
                </div>
                {/* {<AdminFooter />} */}
              </div>
            </div>

          </div>
        </div>
      ) : (
        <Routes>
          {getRoutes(homeRoutes)}
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      )}

      <Toaster
        position="top-center"
        reverseOrder={false}
      />
    </>
  )
}

export default App
