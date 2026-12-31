/**
 * @module layout/PrivateRouting
 * @description Route guard redirecting unauthenticated users to login while preserving target path.
 */
import { useSelector } from 'react-redux'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import type { RootState } from '../global/Redux-Store/Store';
import { useEffect } from 'react';
import { scrollToTop } from '../utils/scrollToTop';
import ScrollToTopBtn from '../components/ScrollToTopBtn';
// import { toast } from 'react-toastify';

const PRroute = () => {
  const { isLoggedIn } = useSelector((state: RootState) => state.uniSportX);
  const location = useLocation();

  // Scroll to top when the route changes
  useEffect(() => {
    scrollToTop();
  }, [location.pathname]);


  return isLoggedIn ? <><ScrollToTopBtn/> <Outlet/></> :  <Navigate to="/login" replace />
}

export default PRroute