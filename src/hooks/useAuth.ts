import { useMutation } from '@tanstack/react-query';
import apiClient from '../services/request';
import { useNavigate } from 'react-router-dom';
import { ENDPOINT } from '../constant/endpoint';
import { UseAuth } from '../context/AuthContext';
import { showErrorToast, showSuccessToast } from '../utils/toast';
import { USER_ROLE } from '../constant/constant';
import toast from 'react-hot-toast';
import { getAndStoreFcmToken } from '../notification';

type LoginType = 'user' | 'admin';

interface LoginCredentials {
  username: string;
  password: string;
  loginType: LoginType;
}

const loginMutation = async (data: LoginCredentials) => {
  // const endpoint = data.loginType === 'admin' 
  //   ? ENDPOINT.adminLogin 
  //   : ENDPOINT.userLogin;

  const response = await apiClient.post(ENDPOINT.adminLogin, {
    username: data.username,
    password: data.password
  });
  return response.data?.data;
};

export const useLogin = () => {
  const { login } = UseAuth();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: loginMutation,
    onSuccess: async (data, variables) => {
      const token = data.token;
      if (token) {
        if (data?.user?.role === USER_ROLE.RETAILER || data?.user?.role === "CUSTOMER") {
          toast.error(`You are not authorized to login as role ${data?.user?.role}`);
          return
        }
        showSuccessToast('Login successful!');
        login(token);
        
        await getAndStoreFcmToken();
        setTimeout(() => {
          if (variables.loginType === 'admin') {
            navigate('/admin/dashboard');
          } else {
            navigate('/dashboard');
          }
        }, 100);
      }
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message || 'Login failed. Please try again.';
      showErrorToast(errorMessage);
      console.error(error);
    },
  });
};